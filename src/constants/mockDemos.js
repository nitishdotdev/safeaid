export const MOCK_DEMOS = [
  {
    id: 'acid_splash',
    label: 'Lab Chemical Splash',
    category: 'Chemical/Safety Hazard',
    description: 'Accidental dilute hydrochloric acid splash on right hand during chemistry lab. Skin is red and stinging, no open wound yet.',
    data: {
      urgency: 'HIGH',
      situation_summary: 'Reported chemical acid splash to hand in laboratory environment with acute stinging and localized erythema.',
      immediate_actions: [
        'Flush the affected area continuously under cool running water for at least 15 to 20 minutes.',
        'Remove any jewelry, rings, or contaminated clothing near the exposure area immediately while rinsing.',
        'Do not scrub or rub the irritated skin.',
        'Cover the area loosely with a clean, sterile non-adherent dressing or clean plastic wrap after thorough flushing.',
        'Notify the lab safety coordinator and report to the Campus Health Center.'
      ],
      do_not: [
        'Do NOT apply neutralizing chemicals (such as vinegar or baking soda) as the chemical reaction releases heat and worsens tissue damage.',
        'Do NOT apply ice, oily ointments, or butter to the chemical burn.',
        'Do NOT pop or puncture any blisters that may form.'
      ],
      warning_signs: [
        'Severe blistering, skin peeling, or charring.',
        'Chemical exposure spreading to eyes, face, or airway.',
        'Persistent severe pain or numbness after 20 minutes of continuous flushing.'
      ],
      seek_help: 'Visit the Campus Health Center or emergency room immediately for medical evaluation and to prevent chemical tissue progression.',
      emergency_required: false
    }
  },
  {
    id: 'deep_bleeding',
    label: 'Active Bleeding Laceration',
    category: 'Bleeding',
    description: 'Deep cut on forearm from shattered laboratory beaker with continuous pulsating bleeding.',
    data: {
      urgency: 'EMERGENCY',
      situation_summary: 'Deep laceration on forearm with rapid active bleeding requiring immediate direct pressure and wound stabilization.',
      immediate_actions: [
        'Apply firm, continuous direct pressure over the wound using a clean cloth or sterile gauze without lifting.',
        'Elevate the injured arm above heart level to decrease blood pressure at the wound site.',
        'If blood soaks through, add another cloth on top—do NOT remove the initial cloth.',
        'Keep the injured individual seated or lying down to prevent fainting from shock.',
        'Have a peer call Campus Emergency SOS (112) immediately.'
      ],
      do_not: [
        'Do NOT repeatedly remove the cloth to check bleeding during the first 10 minutes.',
        'Do NOT apply a makeshift tourniquet unless trained and bleeding is uncontrollably life-threatening.',
        'Do NOT probe or dig into the wound to remove deeply embedded glass shards.'
      ],
      warning_signs: [
        'Bleeding pulses or spurts in rhythm with the heartbeat.',
        'Bleeding fails to stop after 10–15 minutes of firm direct pressure.',
        'Person shows signs of shock: pale clammy skin, confusion, or dizziness.'
      ],
      seek_help: 'Call 112 (India) or your campus emergency number immediately for urgent ambulance dispatch and surgical wound closure.',
      emergency_required: true
    }
  },
  {
    id: 'minor_burn',
    label: 'Thermal Burn',
    category: 'Burn',
    description: 'Accidental contact with a hot soldering iron in robotics lab. Area is red, small blister forming on thumb.',
    data: {
      urgency: 'MODERATE',
      situation_summary: 'Localized second-degree thermal contact burn on thumb with intact blister formation.',
      immediate_actions: [
        'Cool the burn immediately under gentle, cool running water for 10–15 minutes.',
        'Remove rings or tight items from the hand before swelling develops.',
        'Cover loosely with a clean, non-stick sterile gauze or clean film.',
        'Keep the burned area clean and protected.'
      ],
      do_not: [
        'Do NOT apply ice directly to the burn, as extreme cold causes additional tissue ischemia.',
        'Do NOT pop, squeeze, or drain the blister.',
        'Do NOT apply toothpaste, butter, or greasy household substances.'
      ],
      warning_signs: [
        'Burn covers an area larger than 3 inches across.',
        'Signs of infection develop (increasing redness, swelling, pus, or fever).',
        'Burn becomes completely white, dark brown, or numb.'
      ],
      seek_help: 'Have the campus nurse evaluate the burn if blister breaks or if pain remains severe.',
      emergency_required: false
    }
  }
];
