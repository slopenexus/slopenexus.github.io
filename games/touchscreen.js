(function () {
  var attachedCanvases = new WeakSet();

  function attachTouchControls(canvas) {
    if (attachedCanvases.has(canvas)) return;
    attachedCanvases.add(canvas);
    canvas.style.touchAction = "none";

    var activeTouchId = null;
    var previousTouch = null;
    var leftPressed = false;
    var rightPressed = false;

    function setKey(key, keyCode, pressed) {
      var isPressed = key === "ArrowLeft" ? leftPressed : rightPressed;
      if (isPressed === pressed) return;

      canvas.dispatchEvent(new KeyboardEvent(pressed ? "keydown" : "keyup", {
        key: key,
        code: key,
        keyCode: keyCode,
        which: keyCode,
        bubbles: true
      }));

      if (key === "ArrowLeft") {
        leftPressed = pressed;
      } else {
        rightPressed = pressed;
      }
    }

    function updateKeys(clientX) {
      var bounds = canvas.getBoundingClientRect();
      var isRightHalf = clientX - bounds.left > bounds.width / 2;
      setKey("ArrowLeft", 37, !isRightHalf);
      setKey("ArrowRight", 39, isRightHalf);
    }

    function dispatchMouse(type, touch, buttons) {
      var movementX = previousTouch ? touch.clientX - previousTouch.clientX : 0;
      var movementY = previousTouch ? touch.clientY - previousTouch.clientY : 0;

      canvas.dispatchEvent(new MouseEvent(type, {
        clientX: touch.clientX,
        clientY: touch.clientY,
        screenX: touch.screenX,
        screenY: touch.screenY,
        button: 0,
        buttons: buttons,
        movementX: movementX,
        movementY: movementY,
        bubbles: true
      }));

      previousTouch = touch;
    }

    function findTouch(touches, identifier) {
      for (var i = 0; i < touches.length; i++) {
        if (touches[i].identifier === identifier) return touches[i];
      }
      return null;
    }

    function handleTouchStart(event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (activeTouchId !== null || event.changedTouches.length === 0) return;

      var touch = event.changedTouches[0];
      activeTouchId = touch.identifier;
      dispatchMouse("mousemove", touch, 1);
      dispatchMouse("mousedown", touch, 1);
      updateKeys(touch.clientX);
    }

    function handleTouchMove(event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (activeTouchId === null) return;

      var touch = findTouch(event.changedTouches, activeTouchId);
      if (!touch) return;
      dispatchMouse("mousemove", touch, 1);
      updateKeys(touch.clientX);
    }

    function handleTouchEnd(event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (activeTouchId === null || findTouch(event.touches, activeTouchId)) return;

      if (event.touches.length > 0) {
        var touch = event.touches[0];
        activeTouchId = touch.identifier;
        dispatchMouse("mousemove", touch, 1);
        updateKeys(touch.clientX);
        return;
      }

      activeTouchId = null;
      if (previousTouch) dispatchMouse("mouseup", previousTouch, 0);
      setKey("ArrowLeft", 37, false);
      setKey("ArrowRight", 39, false);
      previousTouch = null;
    }

    var options = { capture: true, passive: false };
    canvas.addEventListener("touchstart", handleTouchStart, options);
    canvas.addEventListener("touchmove", handleTouchMove, options);
    canvas.addEventListener("touchend", handleTouchEnd, options);
    canvas.addEventListener("touchcancel", handleTouchEnd, options);
  }

  var canvas = document.querySelector("canvas");
  if (canvas) {
    attachTouchControls(canvas);
    return;
  }

  var observer = new MutationObserver(function () {
    var createdCanvas = document.querySelector("canvas");
    if (!createdCanvas) return;
    observer.disconnect();
    attachTouchControls(createdCanvas);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
