import { htmlToElement } from "./html-to-element";
import { showSnackbar } from "./snackbar";

/** On <body> while the webcam stands in for the target. */
const WEBCAM_CLASS = "cbt-shorts-webcam";

// Per tab, as the Shorts mode itself.
const ON_KEY = "cbt-shorts-webcam";

// Not in chrome.storage.sync: the id only means something on this computer.
const DEVICE_KEY = "cbt-shorts-webcam-device";

const ERRORS = {
  NotAllowedError: "Chrome has no access to the webcam: allow it for this site",
  NotFoundError: "No webcam found",
  NotReadableError: "The webcam is already in use",
};

/** The next Shorts session starts without the webcam. */
export function forgetWebcam() {
  sessionStorage.removeItem(ON_KEY);
}

/**
 * Lets the webcam take the place of the target on the stage. Picture only: the
 * recorder takes care of the sound.
 *
 * @returns {() => void} Turns the webcam off and removes everything.
 */
export function addWebcam(stage, actions) {
  const video = htmlToElement(
    `<video class="cbt-shorts__webcam" autoplay muted playsinline></video>`,
  );
  // The parser leaves the property alone, and Chrome only autoplays muted.
  video.muted = true;
  const button = htmlToElement(
    `<button type="button" id="cbt-shorts-webcam" class="button hint--top" aria-pressed="false" data-hint="Webcam (Ctrl+0)">Webcam</button>`,
  );
  const select = htmlToElement(
    `<select id="cbt-shorts-webcam-device" aria-label="Webcam to use" hidden></select>`,
  );
  stage.append(video);
  actions.append(button, select);

  let stream = null;
  // Told apart by number: Chrome may still be asking when the webcam is
  // turned off, and its answer must not turn it on again.
  let request = 0;

  function release() {
    request++;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
  }

  function show(on) {
    document.body.classList.toggle(WEBCAM_CLASS, on);
    button.setAttribute("aria-pressed", on);
    select.hidden = !on;
  }

  function turnOff() {
    release();
    show(false);
    forgetWebcam();
  }

  async function turnOn() {
    release();
    const current = request;
    sessionStorage.setItem(ON_KEY, "on");
    try {
      const answer = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          // Ideal, not exact: an unplugged webcam gives way to another one.
          deviceId: { ideal: localStorage.getItem(DEVICE_KEY) ?? "" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });
      if (current !== request) {
        answer.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = answer;
      const [track] = stream.getVideoTracks();
      track.addEventListener("ended", turnOff);
      video.srcObject = stream;
      show(true);
      await listDevices(track.getSettings().deviceId);
    } catch (error) {
      if (current === request) {
        turnOff();
        showSnackbar(ERRORS[error.name] ?? "The webcam did not start");
      }
    }
  }

  // Chrome only names the webcams once one of them is allowed.
  async function listDevices(currentId) {
    const devices = await navigator.mediaDevices.enumerateDevices();
    select.replaceChildren(
      ...devices
        .filter(({ kind }) => "videoinput" === kind)
        .map(
          ({ label, deviceId }) =>
            new Option(label, deviceId, false, currentId === deviceId),
        ),
    );
  }

  button.addEventListener("click", () => {
    if (null === sessionStorage.getItem(ON_KEY)) {
      turnOn();
    } else {
      turnOff();
    }
  });

  // On the capture phase, ahead of the editor, which would otherwise take the
  // keystroke while it has the focus.
  function onKeyDown(event) {
    if (!isShortcut(event)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    // A key held down must not turn the webcam on and off in a loop.
    if (!event.repeat) {
      button.click();
    }
  }
  document.addEventListener("keydown", onKeyDown, true);

  select.addEventListener("change", () => {
    localStorage.setItem(DEVICE_KEY, select.value);
    turnOn();
  });

  if (null !== sessionStorage.getItem(ON_KEY)) {
    turnOn();
  }

  return () => {
    document.removeEventListener("keydown", onKeyDown, true);
    release();
    show(false);
    video.remove();
    button.remove();
    select.remove();
  };
}

/**
 * Ctrl+0, next to the Ctrl+1 to Ctrl+9 of the output groups.
 *
 * Read from `code`, not `key`: on an AZERTY keyboard the digit row types `à`
 * unless Shift is held.
 */
function isShortcut({ ctrlKey, metaKey, altKey, shiftKey, code }) {
  return (
    ctrlKey &&
    !metaKey &&
    !altKey &&
    !shiftKey &&
    ["Digit0", "Numpad0"].includes(code)
  );
}
