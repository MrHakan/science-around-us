export default {
  id: 'blood',
  title: 'Blood: transport, clots and groups',
  field: 'biology',
  simple: [
    'Blood carries oxygen, food, warmth and messages to every cell, and takes waste away.',
    'It is a yellowish liquid full of cells: red ones for oxygen, white ones for defence and platelets for repairs.',
    'If a vessel tears, blood plugs the hole by itself. If the wrong group is given, it attacks the foreign cells.',
  ],
  sections: [
    {
      title: 'A river with passengers',
      body: [
        '<p>An adult has about five litres of blood. Let a tube of it stand and it settles into layers. On top is a clear, yellowish liquid, the <span class="term" data-def="The liquid part of blood: mostly water with proteins, salts, sugar and messengers.">plasma</span>. At the bottom lie the red cells. Between them is a thin pale line of white cells and platelets.</p>',
        '<p>A red blood cell is a flat, flexible disc. It is little more than a bag of <span class="term" data-def="The red, iron-containing protein in red blood cells that carries oxygen.">haemoglobin</span>, a protein with iron that takes up oxygen in the lungs and lets it go where it is needed. The cell has no nucleus. It lives for about four months, and the marrow in your bones makes more than two million new ones every second.</p>',
        '<p>More red cells carry more oxygen, but they also make the blood thicker and harder to pump. The best mixture lies at a little over two fifths, and that is what most people have.</p>',
      ].join(''),
    },
    {
      title: 'A leak that mends itself',
      body: [
        '<p>Cut your finger and it bleeds for a few minutes, then stops. First the vessel tightens. Then <span class="term" data-def="Tiny scraps of cells in the blood that stick to a torn vessel and plug it.">platelets</span> stick to the torn edge and to each other. At the same time a chain of proteins is switched on, one after another. Its last step turns a dissolved protein into threads of <span class="term" data-def="A protein that joins into sticky threads and holds a blood clot together.">fibrin</span>, and these tie the plug together.</p>',
        '<p>Too little clotting is dangerous, and so is too much. A clot in a vessel of the heart causes a heart attack, one in the brain a stroke. A healthy body keeps the balance.</p>',
      ].join(''),
    },
    {
      title: 'Four groups',
      body: [
        '<p>Red cells carry small marks made of sugar. Some people have the mark A, some B, some both and some none. The last group is called O. The liquid of your blood holds <span class="term" data-def="Y-shaped proteins of the immune system that grab one particular mark on a foreign thing.">antibodies</span> against the marks you lack. They clump foreign cells that carry them.</p>',
        '<p>That is why the group is tested before blood is given. A further mark is the rhesus factor, the plus or minus behind the letter. It can matter in pregnancy when mother and child differ, and doctors can prevent the problem with an injection.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Oxygen in a litre of blood = haemoglobin (about 150 grams) × 1.34 millilitres per gram × the share of seats that are taken. That gives 200 millilitres. The same litre of plasma alone could dissolve only 3. The heart pumps five litres a minute, so about one litre of oxygen a minute leaves it at rest. Only a quarter of that is used.</p>',
        '<p>The thickness of blood grows roughly like e<sup>2.31 <i>h</i></sup>, where <i>h</i> is the share of red cells. The oxygen brought is then proportional to <i>h</i> · e<sup>−2.31 <i>h</i></sup>. This has its maximum at <i>h</i> = 1/2.31 = 43 percent, right in the healthy range.</p>',
        '<p>In a plug that grows by calling helpers, the speed depends on what is already there. Such a curve is S-shaped: slow at first, then fast, then slow again when all places are filled.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1665 blood was passed from one dog to another. Attempts with humans soon followed. Some worked and others killed, and nobody knew why. In 1900 Karl Landsteiner in Vienna mixed blood from his colleagues in small dishes and saw that some mixtures clumped and others did not. He sorted them into groups and received the Nobel Prize in 1930.</p>',
        '<p>Giulio Bizzozero described the platelets in 1882 while he watched blood flow through the vessels of living animals. In 1952 doctors in England found a new kind of haemophilia. They named the missing protein after a boy called Stephen Christmas.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The wound is drawn as a flat slice, and there are far fewer cells than in reality: a drop of blood holds some 250 million. The vessel does not tighten in the model, although this is the first thing that happens. The dozen clotting proteins are gathered into one step. Each antibody is drawn as a single Y, while most of those against A and B are five Ys joined in a star.</p>',
        '<p>The times and the amount of blood fit a small cut; they are chosen, not measured. A deep wound that spurts or does not stop needs firm pressure and help at once. Blood groups have many more marks than A and B; more than 40 systems are known. The curve of thickness holds for large vessels.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A bruise is blood that has leaked under the skin. It changes colour as the red dye is broken down.',
    'Pressing on a cut helps, because it slows the flow while the plug is forming.',
    'Mosquitoes put a substance into the bite that stops the blood from clotting.',
    'At a high altitude the body makes more red cells, and some athletes train there for this reason.',
  ],
  misconception: {
    wrong: 'Blood without oxygen is blue.',
    right: 'Blood is always red: bright red with oxygen and dark red with little of it. Veins only look blue through the skin.',
  },
  relation: {
    formula: 'O<sub>2</sub> per litre = 1.34 ml/g × haemoglobin × filled share',
    meaning: 'With 150 grams of haemoglobin per litre and nearly all seats filled, a litre of blood carries about 200 millilitres of oxygen.',
  },
  tryThis: [
    'Press “Cut again” and watch one wound close. First the violet platelets gather, then the pale threads of fibrin.',
    'Set “Platelets” to 10 %. The plug hardly grows, and the red curve stays high for many minutes.',
    'Switch off “Clotting proteins complete”. The plug forms, but it stays loose and goes on leaking.',
    'Choose “Blood groups”, put B in the bag and give it to a patient of group A. Count how many bright cells still swim alone.',
    'Choose “What is in it” and move “Share of red cells” to 65. The cells crowd each other, and less oxygen arrives.',
  ],
  predict: {
    question: 'A patient has blood group O. Which bag can this patient take?',
    options: ['Any bag, because O fits everyone', 'Only a bag of group O', 'Only a bag of group AB'],
    answer: 1,
    check: 'Choose “Blood groups”, set the patient to O and try the four bags one after another.',
    explain: 'O cells carry neither A nor B, so nearly everyone can take them if the rhesus factor fits too. But a patient with O has antibodies against both A and B and can take only O.',
  },
  quiz: [
    {
      q: 'A person has too few platelets. What will you notice?',
      options: ['They get infections very often', 'They are tired and pale', 'Small knocks leave large bruises'],
      answer: 2,
      why: 'Platelets plug the tiny leaks that every knock makes. Without enough of them more blood gets out under the skin. Infections point to white cells, tiredness to red ones.',
    },
    {
      q: 'Why does a patient of group A become ill from blood of group B?',
      options: ['The patient’s antibodies attack the new cells', 'The new cells cannot carry any oxygen', 'Blood of group B is too thick for the vessels'],
      answer: 0,
      why: 'People of group A have antibodies against B in their plasma, even if they have never had foreign blood. These tie the new cells together and break them open.',
    },
    {
      q: 'Some athletes have raised their red cells far above normal. Why is that dangerous?',
      options: ['Red cells use up all the oxygen themselves', 'The blood gets so thick that it flows badly and may clot', 'The kidneys turn the extra cells into poison'],
      answer: 1,
      why: 'Thickness rises steeply with the share of red cells. The heart has to work harder, less oxygen arrives in the end, and clots form more easily.',
    },
  ],
  sources: [
    { title: 'Anatomy and Physiology 2e, ch. 18.1: An Overview of Blood', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-1-an-overview-of-blood' },
    { title: 'Mechanisms of Thrombus Formation', by: 'B. Furie, B. C. Furie', year: 2008, url: 'https://doi.org/10.1056/NEJMra0801082' },
    { title: 'Biological and clinical aspects of ABO blood group system', by: 'E. Hosoi', year: 2008, url: 'https://doi.org/10.2152/jmi.55.174' },
    { title: 'Determinant of the optimal hematocrit', by: 'J. W. Crowell, E. E. Smith', year: 1967, url: 'https://doi.org/10.1152/jappl.1967.22.3.501' },
    { title: 'International Society of Blood Transfusion Working Party on Red Cell Immunogenetics and Blood Group Terminology Report of Gothenburg, Barcelona and four virtual business meetings: Update on blood group systems', by: 'C. A. Hyland et al.', year: 2026, url: 'https://doi.org/10.1111/vox.70148' },
  ],
};
