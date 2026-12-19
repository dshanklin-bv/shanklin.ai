(() => {
  const examples = {
    report: ['Draft a Friday update from approved project notes. List wins, risks and next actions with source references.',
      'Match each claim, date and owner to the notes. List missing risks and unsupported claims.',
      'Project lead', 'A deadline conflicts across sources or a risk has no owner.', 'Less chasing updates before the Friday meeting.'],
    meeting: ['Turn approved meeting notes into an action list with owners, due dates and supporting quotes.',
      'Check every commitment against the notes. Flag suggestions that the draft treats as decisions.',
      'Meeting chair', 'A commitment, owner or due date is unclear.', 'Fewer follow-up messages asking who agreed to what.'],
    inbox: ['Group redacted customer requests by topic and propose a queue for each using our routing guide.',
      'Check each proposed queue against the guide. Flag missed urgent issues and duplicate requests.',
      'Support lead', 'A request is urgent, sensitive or has no matching rule.', 'Less worry about urgent requests getting buried.'],
    custom: ['', '', '', '', '']
  };
  const root = document.querySelector('#team');
  const form = root.querySelector('form');
  const panels = [...form.querySelectorAll('section')];
  const field = key => form.elements.namedItem(key);
  const value = key => field(key).value.trim();
  const advance = form.querySelector('#advance');
  const plan = form.querySelector('#plan');
  const output = form.querySelector('output');
  let step = 0;
  let job;

  function estimate() {
    const inputs = ['before','run','review'].map(field);
    if (inputs.some(input => input.value === '' || !input.validity.valid)) return '';
    const [before, run, review] = inputs.map(input => input.valueAsNumber);
    const delta = before - run - review;
    const change = delta > 0 ? delta + ' minutes saved' : delta < 0 ? -delta + ' extra minutes' : 'no time saved';
    return 'Week 1 estimate · ' + change + ' (' + before + ' → ' + (run + review) + ' person-minutes).'
      + (delta <= 0 ? ' Narrow the task or keep the current process unless the quality gain is worth the cost.' : '');
  }

  function buildPlan() {
    return [
      'One-week AI trial · ' + value('owner'),
      'Team goal — ' + value('relief'),
      'Drafting agent — ' + value('task'),
      'Checking agent — ' + value('check') + ' Return discrepancies and cite the original sources.',
      'Both agents — Use only approved material. Do not send, publish or change records. Stop and ask ' + value('owner') + ' for a decision under this condition — ' + value('stop'),
      'Human owner — ' + value('owner') + ' reviews the evidence, corrects mistakes and approves any action.',
      estimate() + ' Budget ' + value('run') + ' minutes for setup and running, plus ' + value('review') + ' for review and fixes.',
      'Friday review — Compare actual time with the old process for the same amount of work. Record missed issues and corrections. Ask the team what felt easier and whose workload increased. Keep, revise or stop based on time, accuracy and team feedback.'
    ].join('\n\n');
  }

  function show(index, focus = true) {
    step = index;
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      panel.querySelectorAll('input,textarea').forEach(input => { input.disabled = panel.hidden; });
    });
    root.querySelector('#count').textContent = 'Step ' + (index + 1) + ' of 4';
    root.querySelector('progress').value = index + 1;
    form.querySelector('.controls').hidden = !index;
    advance.textContent = ['', 'Estimate time →', 'Build my plan →', 'Choose a task'][index];
    if (index === 2) output.textContent = estimate();
    if (index === 3) {
      plan.textContent = buildPlan();
      form.querySelector('[role=status]').textContent = '';
    }
    if (focus) {
      const heading = panels[index].querySelector('h2');
      heading.tabIndex = -1;
      heading.setAttribute('aria-describedby','count');
      heading.focus({preventScroll:true});
      root.scrollIntoView({block:'start'});
    }
  }

  form.querySelectorAll('[data-job]').forEach(button => button.addEventListener('click', () => {
    if (job !== button.dataset.job) {
      job = button.dataset.job;
      form.reset();
      ['task','check','owner','stop','relief'].forEach((key,i) => { field(key).value = examples[job][i]; });
      plan.textContent = '';
    }
    show(1);
  }));
  form.addEventListener('input', () => {
    if (step === 2) output.textContent = estimate();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!step) return;
    for (const input of panels[step].querySelectorAll('input,textarea')) {
      if (!input.value.trim()) {
        input.value = '';
        input.reportValidity();
        return;
      }
    }
    show((step + 1) % 4);
  });
  form.querySelector('#back').addEventListener('click', () => show(step - 1));
  show(0, false);
  root.querySelector('.meter').hidden = false;
  form.hidden = false;
})();