(() => {
  const song = document.querySelector('#song');
  const button = document.querySelector('#music-toggle');
  const status = document.querySelector('#music-status');
  let needsGesture = true;
  let attempt = 0;

  function update(playing) {
    button.classList.toggle('playing', playing);
    button.setAttribute('aria-label', (playing ? '暂停' : '播放') + '汪苏泷《站台》');
    button.title = button.getAttribute('aria-label');
  }

  function play() {
    const id = ++attempt;
    song.play().catch(error => {
      if (id !== attempt || error.name === 'AbortError') return;
      status.textContent = error.name === 'NotAllowedError' ? '轻点树景即可开声' : '音乐加载失败，点此重试';
    });
  }

  function startFromScene() {
    if (needsGesture) play();
  }

  const scene = document.querySelector('.scene');
  scene.addEventListener('pointerup', startFromScene);
  scene.addEventListener('keyup', startFromScene);
  song.addEventListener('playing', () => {
    needsGesture = false;
    status.textContent = '';
    update(true);
  });
  song.addEventListener('pause', () => update(false));
  song.addEventListener('error', () => {
    status.textContent = '音乐加载失败，点此重试';
    update(false);
  });
  button.addEventListener('click', () => {
    needsGesture = false;
    status.textContent = '';
    if (song.paused || song.error) {
      if (song.error) song.load();
      play();
    } else {
      attempt++;
      song.pause();
    }
  });

  song.controls = false;
  song.hidden = true;
  button.hidden = false;
  update(!song.paused);
  play();
})();
