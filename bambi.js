(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const poseIndex = {
    sit: 0, walkA: 2, walkB: 3, walkC: 4, walkD: 5,
    jump: 6, antlersRight: 7, antlersLeft: 8, nap: 9, nibble: 10, curious: 11,
  };
  const page = window.location.pathname.split('/').pop().replace(/\.html$/, '');
  const firstReaction = { projects: 'nibble', collection: 'curious', about: 'nap' }[page] ?? 'jump';

  document.body.insertAdjacentHTML('beforeend', `
    <div class="bambi" data-action="sit" hidden>
      <p class="bambi-greeting" aria-hidden="true" hidden>Hey, I'm Bambi!</p>
      <button class="bambi-button" type="button" aria-label="Play with Bambi">
        <span class="bambi-motion" aria-hidden="true">
          <span class="bambi-sprite"></span>
        </span>
      </button>
      <span class="bambi-effects" aria-hidden="true"></span>
    </div>
  `);

  const bambi = document.querySelector('.bambi');
  const greeting = bambi.querySelector('.bambi-greeting');
  const button = bambi.querySelector('.bambi-button');
  const sprite = bambi.querySelector('.bambi-sprite');
  const effects = bambi.querySelector('.bambi-effects');
  let sequenceTimer;
  let effectTimer;
  let greetingTimer;
  let nextReaction = firstReaction;
  let waitingReaction;
  let entered = false;

  function setPose(name) {
    const index = poseIndex[name];
    bambi.dataset.pose = name;
    sprite.style.setProperty('--bambi-column', (index % 4) * 100 / 3 + '%');
    sprite.style.setProperty('--bambi-row', Math.floor(index / 4) * 50 + '%');
  }

  function playFrames(action, frames, onFinish) {
    window.clearTimeout(sequenceTimer);
    bambi.dataset.action = action;
    let index = 0;

    function nextFrame() {
      if (index === frames.length) {
        onFinish();
        return;
      }
      const [pose, time] = frames[index++];
      setPose(pose);
      sequenceTimer = window.setTimeout(nextFrame, time);
    }

    nextFrame();
  }

  function clearEffects() {
    window.clearTimeout(effectTimer);
    effects.replaceChildren();
  }

  function showHearts() {
    clearEffects();
    const offsets = [[-32, -38], [-14, -55], [12, -47], [22, -30]];
    for (const [index, [x, y]] of offsets.entries()) {
      const heart = document.createElement('span');
      heart.className = 'bambi-heart';
      heart.textContent = '♥';
      heart.style.setProperty('--heart-x', x + 'px');
      heart.style.setProperty('--heart-y', y + 'px');
      heart.style.animationDelay = index * 48 + 'ms';
      effects.append(heart);
    }
    effectTimer = window.setTimeout(clearEffects, 1050);
  }

  function showSleep() {
    clearEffects();
    const sleep = document.createElement('span');
    sleep.className = 'bambi-sleep';
    sleep.textContent = 'z z z';
    effects.append(sleep);
  }

  function sit() {
    clearEffects();
    bambi.dataset.action = 'sit';
    setPose('sit');
  }

  function react(reaction) {
    if (!entered) {
      waitingReaction = reaction;
      return;
    }
    greeting.hidden = true;
    window.clearTimeout(greetingTimer);
    clearEffects();

    if (reaction === 'delight') {
      showHearts();
      const frames = reducedMotion.matches
        ? [['antlersRight', 990]]
        : [['antlersLeft', 145], ['antlersRight', 145], ['antlersLeft', 145], ['antlersRight', 555]];
      playFrames('delight', frames, sit);
    } else if (reaction === 'nap') {
      showSleep();
      playFrames('nap', [['nap', 4700]], sit);
    } else if (reaction === 'nibble') {
      playFrames('nibble', [['nibble', 2650]], sit);
    } else if (reaction === 'curious') {
      playFrames('curious', [['curious', 1700]], sit);
    } else {
      const frames = reducedMotion.matches
        ? [['antlersRight', 685]]
        : [['curious', 90], ['jump', 400], ['curious', 105], ['antlersRight', 90]];
      playFrames('jump', frames, sit);
    }
  }

  function settleIn() {
    entered = true;
    sit();
    greeting.hidden = false;
    greetingTimer = window.setTimeout(() => { greeting.hidden = true; }, 3200);
    if (waitingReaction) {
      const reaction = waitingReaction;
      waitingReaction = undefined;
      react(reaction);
    }
  }

  button.addEventListener('click', () => {
    const reaction = nextReaction;
    nextReaction = reaction === 'delight' ? firstReaction : 'delight';
    react(reaction);
  });

  button.addEventListener('contextmenu', event => {
    event.preventDefault();
    nextReaction = firstReaction;
    react('delight');
  });

  const frames = ['walkA', 'walkB', 'walkC', 'walkD'];
  const steps = Array.from({ length: 10 }, (_, index) => [frames[index % frames.length], 140]);
  const atlas = new Image();
  atlas.src = 'images/bambi-sprites.png';

  function arrive() {
    bambi.hidden = false;
    if (reducedMotion.matches) settleIn();
    else playFrames('walk', steps, settleIn);
  }

  atlas.decode().then(arrive, arrive);
})();
