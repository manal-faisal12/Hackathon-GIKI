// Smart Symptom Decision Tree (hardcoded, deterministic, no AI).
//
// Each body zone maps to a tree: { start, nodes }.
// A node is either:
//   yes/no node: { icon, prompt, yes: Outcome, no: Outcome }   ("not sure" follows the `no` path, scores 0)
//   choice node: { type: 'choice', icon, prompt, options: [{ id, label, visual?, ...Outcome }] }
// Outcome: { next?: nodeId, points?: number, redFlag?: string, concern?: string }
//   - next omitted  -> questions finished, go to triage
//   - redFlag       -> forces a RED (go to emergency) result
//   - concern       -> shown to the provider in the summary
//   - points        -> added to the triage score
//
// Prompts are written for the PROVIDER/caregiver; the patient answers from the icon.

const fever = (next) => ({
  icon: '🤒',
  prompt: 'Do you have a fever or feel very hot?',
  yes: { next, points: 2, concern: 'Fever reported' },
  no: { next },
});

// Limb tree factory (arms and legs share structure with small differences).
const limbTree = ({ isLeg = false, cardiacCheck = false } = {}) => {
  const nodes = {
    injury: {
      icon: '🤕',
      prompt: 'Did it start after a fall, hit or accident?',
      yes: { next: 'move', points: 1, concern: 'Pain after injury' },
      no: { next: 'move' },
    },
    move: {
      icon: isLeg ? '🚷' : '🚫',
      prompt: isLeg ? 'Unable to stand or put weight on it?' : 'Unable to move or use it?',
      yes: { next: 'swell', points: 3, concern: 'Loss of function — possible fracture or serious injury' },
      no: { next: 'swell' },
    },
    swell: {
      icon: '🎈',
      prompt: 'Is it swollen, red or warm to touch?',
      yes: {
        next: 'numb',
        points: 2,
        concern: isLeg ? 'Swollen, warm leg — possible blood clot (DVT)' : 'Swelling / redness — possible infection or injury',
      },
      no: { next: 'numb' },
    },
    numb: {
      icon: '🧊',
      prompt: 'Is it numb, cold, or turning pale/blue?',
      yes: { redFlag: 'Numb, cold or pale limb — possible loss of blood supply' },
      no: {},
    },
  };
  if (cardiacCheck) {
    nodes.chestToo = {
      icon: '🫀',
      prompt: 'Is there also pain or pressure in your chest or jaw?',
      yes: { next: 'breath', points: 3, concern: 'Left arm + chest/jaw pain — cardiac pattern' },
      no: { next: 'injury' },
    };
    nodes.breath = {
      icon: '😮‍💨',
      prompt: 'Is it hard to breathe?',
      yes: { redFlag: 'Left arm + chest pain with breathlessness — possible heart attack' },
      no: { next: 'injury' },
    };
    return { start: 'chestToo', nodes };
  }
  return { start: 'injury', nodes };
};

const lowerBackTree = {
  start: 'injury',
  nodes: {
    injury: {
      icon: '🤕',
      prompt: 'Did it start after a fall, lifting or accident?',
      yes: { next: 'numb', points: 2, concern: 'Back pain after injury' },
      no: { next: 'numb' },
    },
    numb: {
      icon: '⚡',
      prompt: 'Numbness or weakness in your legs, or between your legs?',
      yes: { next: 'bladder', redFlag: 'Back pain with leg/saddle numbness — possible spinal cord compression' },
      no: { next: 'bladder' },
    },
    bladder: {
      icon: '🚽',
      prompt: 'Have you lost control of your bladder or bowels?',
      yes: { next: 'fever', redFlag: 'Loss of bladder/bowel control — possible cauda equina syndrome' },
      no: { next: 'fever' },
    },
    fever: fever(undefined),
  },
};

export const TREES = {
  chest: {
    start: 'arm',
    nodes: {
      arm: {
        icon: '💪',
        prompt: 'Does the pain spread to your left arm, jaw or back?',
        yes: { next: 'breath', points: 3, concern: 'Chest pain radiating to arm/jaw — cardiac pattern' },
        no: { next: 'breath' },
      },
      breath: {
        icon: '😮‍💨',
        prompt: 'Is it hard to breathe?',
        yes: { next: 'sweat', redFlag: 'Chest pain with shortness of breath — possible heart attack' },
        no: { next: 'sweat' },
      },
      sweat: {
        icon: '💦',
        prompt: 'Are you sweating, sick to your stomach, or dizzy?',
        yes: { points: 2, concern: 'Sweating / nausea / dizziness with chest pain' },
        no: {},
      },
    },
  },

  head: {
    start: 'sudden',
    nodes: {
      sudden: {
        icon: '⚡',
        prompt: 'Did it start suddenly, within seconds?',
        yes: { next: 'worst', points: 3, concern: 'Sudden-onset (thunderclap) headache' },
        no: { next: 'fever' },
      },
      worst: {
        icon: '🌋',
        prompt: 'Is this the worst headache of your life?',
        yes: { next: 'face', redFlag: 'Sudden "worst-ever" headache — possible bleeding in the brain' },
        no: { next: 'fever' },
      },
      fever: {
        icon: '🤒',
        prompt: 'Do you have a fever or feel very hot?',
        yes: { next: 'stiff', points: 2, concern: 'Headache with fever' },
        no: { next: 'face' },
      },
      stiff: {
        icon: '🦒',
        prompt: 'Is your neck stiff, or does it hurt to bend your head down?',
        yes: { next: 'face', redFlag: 'Fever with stiff neck — possible meningitis' },
        no: { next: 'face' },
      },
      face: {
        icon: '🫤',
        prompt: 'Face drooping, or weakness/numbness on one side of the body?',
        yes: { next: 'vision', redFlag: 'One-sided weakness or face droop — possible stroke' },
        no: { next: 'vision' },
      },
      vision: {
        icon: '👁️',
        prompt: 'Blurred or double vision?',
        yes: { points: 2, concern: 'Visual disturbance with headache' },
        no: {},
      },
    },
  },

  abdomen: {
    start: 'where',
    nodes: {
      where: {
        type: 'choice',
        icon: '🎯',
        prompt: 'Where exactly in the belly?',
        options: [
          { id: 'UR', label: 'Upper right', visual: 'UR', next: 'eating' },
          { id: 'UL', label: 'Upper left', visual: 'UL', next: 'vomit' },
          { id: 'C', label: 'Middle', visual: 'C', next: 'eating' },
          { id: 'LR', label: 'Lower right', visual: 'LR', next: 'walk' },
          { id: 'LL', label: 'Lower left', visual: 'LL', next: 'vomit' },
        ],
      },
      eating: {
        icon: '🍔',
        prompt: 'Is it worse after eating (especially fatty food)?',
        yes: { next: 'fever', points: 2, concern: 'Upper/middle pain after meals — possible gallbladder or ulcer' },
        no: { next: 'fever' },
      },
      walk: {
        icon: '🚶',
        prompt: 'Is it worse when walking, coughing or going over bumps?',
        yes: { next: 'fever', points: 3, concern: 'Lower-right pain worse with movement — possible appendicitis' },
        no: { next: 'fever' },
      },
      fever: fever('vomit'),
      vomit: {
        icon: '🤮',
        prompt: 'Are you vomiting?',
        yes: { next: 'blood', points: 1, concern: 'Vomiting' },
        no: { next: 'blood' },
      },
      blood: {
        icon: '🩸',
        prompt: 'Blood in vomit or stool, or black stool?',
        yes: { redFlag: 'Signs of bleeding in the gut' },
        no: {},
      },
    },
  },

  pelvis: {
    start: 'urine',
    nodes: {
      urine: {
        icon: '🚽',
        prompt: 'Does it burn or hurt when you pee?',
        yes: { next: 'fever', points: 1, concern: 'Painful urination — possible urinary infection' },
        no: { next: 'fever' },
      },
      fever: fever('blood'),
      blood: {
        icon: '🩸',
        prompt: 'Is there blood in your urine?',
        yes: { points: 2, concern: 'Blood in urine' },
        no: {},
      },
    },
  },

  neck: {
    start: 'injury',
    nodes: {
      injury: {
        icon: '🤕',
        prompt: 'Did it start after a fall or accident?',
        yes: { next: 'fever', redFlag: 'Neck pain after trauma — protect the spine' },
        no: { next: 'fever' },
      },
      fever: {
        icon: '🤒',
        prompt: 'Do you have a fever or feel very hot?',
        yes: { next: 'stiff', points: 2, concern: 'Neck pain with fever' },
        no: { next: 'numb' },
      },
      stiff: {
        icon: '🦒',
        prompt: 'Does it hurt to bend your head down?',
        yes: { next: 'numb', redFlag: 'Fever with stiff neck — possible meningitis' },
        no: { next: 'numb' },
      },
      numb: {
        icon: '⚡',
        prompt: 'Numbness or tingling in your arms or hands?',
        yes: { points: 2, concern: 'Arm numbness — possible nerve involvement' },
        no: {},
      },
    },
  },

  upperBack: {
    start: 'tearing',
    nodes: {
      tearing: {
        icon: '💥',
        prompt: 'Sudden, tearing pain going through to the chest?',
        yes: { next: 'breath', redFlag: 'Sudden tearing back/chest pain — possible aortic emergency' },
        no: { next: 'breath' },
      },
      breath: {
        icon: '😮‍💨',
        prompt: 'Does it hurt more, or is it hard, to breathe?',
        yes: { next: 'injury', points: 2, concern: 'Pain with breathing' },
        no: { next: 'injury' },
      },
      injury: {
        icon: '🤕',
        prompt: 'Did it start after a fall or accident?',
        yes: { points: 2, concern: 'Back pain after injury' },
        no: {},
      },
    },
  },

  lowerBack: lowerBackTree,
  hips: lowerBackTree,
  leftArm: limbTree({ cardiacCheck: true }),
  rightArm: limbTree(),
  leftLeg: limbTree({ isLeg: true }),
  rightLeg: limbTree({ isLeg: true }),
};

export const ANSWER_LABELS = { yes: 'Yes', no: 'No', unsure: 'Not sure' };

export function getTree(zone) {
  const tree = TREES[zone];
  if (!tree) throw new Error(`No decision tree for zone "${zone}"`);
  return tree;
}

export function getNode(zone, nodeId) {
  return getTree(zone).nodes[nodeId];
}

/**
 * Resolve an answer at a node.
 * @param {string} zone
 * @param {string} nodeId
 * @param {string} answer  'yes' | 'no' | 'unsure' for yes/no nodes, or an option id for choice nodes
 * @returns {{ record: object, next: string|null }}
 */
export function answerNode(zone, nodeId, answer) {
  const node = getNode(zone, nodeId);
  if (!node) throw new Error(`Unknown node "${nodeId}" in zone "${zone}"`);

  let outcome;
  let answerLabel;
  if (node.type === 'choice') {
    outcome = node.options.find((o) => o.id === answer);
    if (!outcome) throw new Error(`Unknown option "${answer}" for node "${nodeId}"`);
    answerLabel = outcome.label;
  } else {
    if (!['yes', 'no', 'unsure'].includes(answer)) throw new Error(`Invalid answer "${answer}"`);
    const base = answer === 'yes' ? node.yes : node.no;
    // "Not sure" follows the "no" path but never scores or flags.
    outcome = answer === 'unsure' ? { next: base.next } : base;
    answerLabel = ANSWER_LABELS[answer];
  }

  const record = {
    nodeId,
    icon: node.icon,
    prompt: node.prompt,
    answer,
    answerLabel,
    points: outcome.points ?? 0,
    redFlag: outcome.redFlag ?? null,
    concern: outcome.concern ?? null,
  };
  return { record, next: outcome.next ?? null };
}
