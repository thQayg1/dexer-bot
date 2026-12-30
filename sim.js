/* Symulacja ataku na stronie głównej. Bez skryptu widać gotowy wynik końcowy. */
{
  const box = document.querySelector('.sim'), run = box.querySelector('button');
  const log = [...box.querySelectorAll('.log li')], rooms = [...box.querySelectorAll('.rooms li[data-out]')];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const show = (step) => {
    log.forEach((li, n) => li.classList.toggle('off', n > step));
    for (const r of rooms) {
      r.classList.toggle('gone', step >= +r.dataset.out && step < +r.dataset.in);
      r.classList.toggle('back', step >= +r.dataset.in);
    }
  };
  const play = () => {
    run.disabled = true;
    let step = 0;
    show(0);
    const next = () => { show(++step); if (step < log.length - 1) setTimeout(next, step < 3 ? 700 : 1100); else { run.disabled = false; run.textContent = run.dataset.again; } };
    setTimeout(next, 900);
  };
  run.hidden = false;
  run.onclick = play;
  if (!calm) play();
}
