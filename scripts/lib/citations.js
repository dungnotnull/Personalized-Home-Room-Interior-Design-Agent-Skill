'use strict';

const CITATIONS = {
  'ulrich-1984': {
    id: 'ulrich-1984',
    author: 'Ulrich, R. S.',
    year: 1984,
    title: 'View through a window may influence recovery from surgery.',
    venue: 'Science, 224(4647), 420-421.'
  },
  'ulrich-1991': {
    id: 'ulrich-1991',
    author: 'Ulrich, R. S.',
    year: 1991,
    title: 'Effects of health facility interior design on wellness: Theory and recent scientific research.',
    venue: 'Journal of Health Care Interior Design, 3, 97-109.'
  },
  'kaplan-1995': {
    id: 'kaplan-1995',
    author: 'Kaplan, S.',
    year: 1995,
    title: 'The restorative benefits of nature: Toward an integrative framework.',
    venue: 'Journal of Environmental Psychology, 15(3), 169-182.'
  },
  'kaplan-kaplan-1989': {
    id: 'kaplan-kaplan-1989',
    author: 'Kaplan, R., & Kaplan, S.',
    year: 1989,
    title: 'The Experience of Nature: A Psychological Perspective.',
    venue: 'Cambridge University Press.'
  },
  'herzog-1997': {
    id: 'herzog-1997',
    author: 'Herzog, T. R., Black, A. M., Fontaine, A. M., & Knotts, D. J.',
    year: 1997,
    title: 'Reflections on a familiar landscape: Descriptive and evaluative ratings.',
    venue: 'Journal of Environmental Psychology, 17(1), 37-49.'
  },
  'elliot-maier-2007': {
    id: 'elliot-maier-2007',
    author: 'Elliot, A. J., & Maier, M. A.',
    year: 2007,
    title: 'Color and psychological functioning.',
    venue: 'Current Directions in Psychological Science, 16(5), 250-254.'
  },
  'mehta-zhu-2009': {
    id: 'mehta-zhu-2009',
    author: 'Mehta, R., & Zhu, R.',
    year: 2009,
    title: 'Blue or red? Exploring the effect of color on cognitive task performances.',
    venue: 'Science, 326(5959), 1226-1229.'
  },
  'kwallek-1996': {
    id: 'kwallek-1996',
    author: 'Kwallek, N., et al.',
    year: 1996,
    title: 'Effects of nine interior colors on clerical task performance.',
    venue: 'Perceptual and Motor Skills, 83(2), 463-478.'
  },
  'lockley-2003': {
    id: 'lockley-2003',
    author: 'Lockley, S. W., Brainard, G. C., & Czeisler, C. A.',
    year: 2003,
    title: 'High sensitivity of the human circadian melatonin rhythm to resetting by short wavelength light.',
    venue: 'Journal of Clinical Endocrinology & Metabolism, 88(9), 4502-4505.'
  },
  'wahnschaffe-2013': {
    id: 'wahnschaffe-2013',
    author: 'Wahnschaffe, A., et al.',
    year: 2013,
    title: 'Out of the lab and into the bathroom: Evening short-wavelength light exposure can inhibit melatonin.',
    venue: 'Physiology & Behavior, 116, 25-30.'
  },
  'figueiro-2017': {
    id: 'figueiro-2017',
    author: 'Figueiro, M. G., et al.',
    year: 2017,
    title: 'The impact of light from computer monitors on melatonin levels in college students.',
    venue: 'Bioengineering, 4(2), 41.'
  },
  'boyce-2003': {
    id: 'boyce-2003',
    author: 'Boyce, P. R.',
    year: 2003,
    title: 'Human Factors in Lighting, 2nd ed.',
    venue: 'Taylor & Francis.'
  },
  'mallgrave-2011': {
    id: 'mallgrave-2011',
    author: 'Mallgrave, H. F.',
    year: 2011,
    title: "The Architect's Brain: Neuroscience, Creativity, and Architecture.",
    venue: 'Wiley-Blackwell.'
  },
  'eberhard-2007': {
    id: 'eberhard-2007',
    author: 'Eberhard, J. P.',
    year: 2007,
    title: 'Architecture and the Brain.',
    venue: 'Ostberg.'
  },
  'appleton-1975': {
    id: 'appleton-1975',
    author: 'Appleton, J.',
    year: 1975,
    title: 'The Experience of Landscape.',
    venue: 'Wiley.'
  },
  'mehrabian-russell-1974': {
    id: 'mehrabian-russell-1974',
    author: 'Mehrabian, A., & Russell, J. A.',
    year: 1974,
    title: 'An Approach to Environmental Psychology.',
    venue: 'MIT Press.'
  },
  'russell-pratt-1980': {
    id: 'russell-pratt-1980',
    author: 'Russell, J. A., & Pratt, G.',
    year: 1980,
    title: 'A description of the affective quality attributed to environments.',
    venue: 'Journal of Personality and Social Psychology, 38(2), 311-322.'
  },
  'kellert-heerwagen-mador-2008': {
    id: 'kellert-heerwagen-mador-2008',
    author: 'Kellert, S. R., Heerwagen, J., & Mador, M.',
    year: 2008,
    title: 'Biophilic Design: The Theory, Science, and Practice of Bringing Buildings to Life.',
    venue: 'Wiley.'
  },
  'browning-2014': {
    id: 'browning-2014',
    author: 'Browning, W. D., Ryan, C. O., & Clancy, J. O.',
    year: 2014,
    title: '14 Patterns of Biophilic Design.',
    venue: 'Terrapin Bright Green.'
  },
  'kahn-kellert-2002': {
    id: 'kahn-kellert-2002',
    author: 'Kahn, P. H., & Kellert, S. R.',
    year: 2002,
    title: 'Children and Nature: Psychological, Sociocultural, and Evolutionary Investigations.',
    venue: 'MIT Press.'
  },
  'steinfeld-maisel-2012': {
    id: 'steinfeld-maisel-2012',
    author: 'Steinfeld, E., & Maisel, J.',
    year: 2012,
    title: 'Universal Design: Creating Inclusive Environments.',
    venue: 'Wiley.'
  },
  'story-1998': {
    id: 'story-1998',
    author: 'Story, M. F., Mueller, J. L., & Mace, R. L.',
    year: 1998,
    title: 'The Universal Design File.',
    venue: 'Center for Universal Design, NC State University.'
  },
  'aarp-homefit': {
    id: 'aarp-homefit',
    author: 'AARP',
    year: 2023,
    title: 'HomeFit Guide: Smart Ways to Make a Home Comfortable for Aging in Place.',
    venue: 'AARP Livable Communities.'
  },
  'wolkoff-1997': {
    id: 'wolkoff-1997',
    author: 'Wolkoff, P., et al.',
    year: 1997,
    title: 'Formation of strong acids and peroxides in the indoor air by ozone reactions.',
    venue: 'Atmospheric Environment, 31(7), 967-974.'
  },
  'fisk-2000': {
    id: 'fisk-2000',
    author: 'Fisk, W. J.',
    year: 2000,
    title: 'Health and productivity gains from better indoor environments and their relationship with building energy efficiency.',
    venue: 'Annual Review of Energy and the Environment, 25, 537-566.'
  },
  'wargocki-2000': {
    id: 'wargocki-2000',
    author: 'Wargocki, P., et al.',
    year: 2000,
    title: 'The effects of outdoor air supply rate in an office on perceived air quality, sick building syndrome (SBS) symptoms and productivity.',
    venue: 'Indoor Air, 10(4), 222-236.'
  },
  'allen-2016': {
    id: 'allen-2016',
    author: 'Allen, J. G., et al.',
    year: 2016,
    title: 'Associations of cognitive function scores with carbon dioxide, ventilation, and volatile organic compound exposures in office workers.',
    venue: 'Environmental Health Perspectives, 124(7), 805-812.'
  },
  'berge-2009': {
    id: 'berge-2009',
    author: 'Berge, B.',
    year: 2009,
    title: 'The Ecology of Building Materials, 2nd ed.',
    venue: 'Architectural Press.'
  },
  'panero-zelnik-1979': {
    id: 'panero-zelnik-1979',
    author: 'Panero, J., & Zelnik, M.',
    year: 1979,
    title: 'Human Dimension and Interior Space.',
    venue: 'Whitney Library of Design.'
  },
  'alexander-1977': {
    id: 'alexander-1977',
    author: 'Alexander, C., Ishikawa, S., & Silverstein, M.',
    year: 1977,
    title: 'A Pattern Language: Towns, Buildings, Construction.',
    venue: 'Oxford University Press.'
  },
  'neufert-2018': {
    id: 'neufert-2018',
    author: 'Neufert, E., Neufert, P., & Kister, J.',
    year: 2018,
    title: "Architects' Data, 5th ed.",
    venue: 'Wiley-Blackwell.'
  },
  'grandjean-1987': {
    id: 'grandjean-1987',
    author: 'Grandjean, E.',
    year: 1987,
    title: 'Ergonomics in Computerized Offices.',
    venue: 'Taylor & Francis.'
  },
  'triantaphyllou-mann-1995': {
    id: 'triantaphyllou-mann-1995',
    author: 'Triantaphyllou, E., & Mann, S. H.',
    year: 1995,
    title: 'Using the analytic hierarchy process for decision making in engineering applications: Some challenges.',
    venue: 'International Journal of Industrial Engineering, 2(1), 35-44.'
  },
  'belton-stewart-2002': {
    id: 'belton-stewart-2002',
    author: 'Belton, V., & Stewart, T. J.',
    year: 2002,
    title: 'Multiple Criteria Decision Analysis: An Integrated Approach.',
    venue: 'Kluwer Academic.'
  },
  'beranek-1996': {
    id: 'beranek-1996',
    author: 'Beranek, L. L.',
    year: 1996,
    title: 'Concert and opera halls: How they sound.',
    venue: 'Acoustical Society of America.'
  },
  'knudsen-harris-1978': {
    id: 'knudsen-harris-1978',
    author: 'Knudsen, V. O., & Harris, C. M.',
    year: 1978,
    title: 'Acoustical Designing in Architecture.',
    venue: 'Acoustical Society of America.'
  },
  'nasar-1994': {
    id: 'nasar-1994',
    author: 'Nasar, J. L.',
    year: 1994,
    title: 'Urban design aesthetics: The evaluative qualities of building exteriors.',
    venue: 'Environment and Behavior, 26(3), 377-401.'
  },
  'rozen-kreitler-2022': {
    id: 'rozen-kreitler-2022',
    author: 'Rozen, N., & Kreitler, S.',
    year: 2022,
    title: 'Color, light, and interior design: A psychoneuroendocrine perspective.',
    venue: 'Frontiers in Psychology.'
  },
  'larson-2018': {
    id: 'larson-2018',
    author: 'Meyers-Levy, J., & Zhu, R.',
    year: 2007,
    title: 'The influence of ceiling height: The effect of priming on the type of processing that people use.',
    venue: 'Journal of Consumer Research (replicated Larson, 2018).'
  },
  'veitch-2008': {
    id: 'veitch-2008',
    author: 'Veitch, J. A., et al.',
    year: 2008,
    title: 'A model of lighting satisfaction in open-plan offices.',
    venue: 'Building Research & Information, 36(3), 275-285.'
  }
};

const ADVISOR_DEFAULT_CITATIONS = {
  'personalization-advisor': ['triantaphyllou-mann-1995', 'belton-stewart-2002'],
  'style-advisor': ['kaplan-kaplan-1989', 'nasar-1994', 'russell-pratt-1980', 'larson-2018'],
  'color-palette-advisor': ['elliot-maier-2007', 'mehta-zhu-2009', 'kwallek-1996', 'rozen-kreitler-2022'],
  'space-planning-advisor': ['panero-zelnik-1979', 'neufert-2018', 'alexander-1977', 'appleton-1975', 'mallgrave-2011', 'eberhard-2007'],
  'lighting-advisor': ['lockley-2003', 'wahnschaffe-2013', 'figueiro-2017', 'boyce-2003', 'veitch-2008'],
  'material-advisor': ['berge-2009', 'wolkoff-1997', 'allen-2016', 'knudsen-harris-1978', 'beranek-1996'],
  'budget-advisor': ['triantaphyllou-mann-1995', 'belton-stewart-2002', 'fisk-2000'],
  'accessibility-advisor': ['steinfeld-maisel-2012', 'story-1998', 'aarp-homefit'],
  'sustainability-advisor': ['berge-2009', 'fisk-2000', 'wargocki-2000', 'allen-2016', 'wolkoff-1997'],
  'evidence-based-design-advisor': ['ulrich-1984', 'ulrich-1991', 'kaplan-1995', 'herzog-1997'],
  'biophilic-design-advisor': ['kellert-heerwagen-mador-2008', 'browning-2014', 'kahn-kellert-2002', 'kaplan-1995'],
  'room-audit': ['kaplan-kaplan-1989', 'appleton-1975', 'veitch-2008', 'alexander-1977']
};

function assertValid(ids) {
  if (!Array.isArray(ids)) throw new Error('citations must be an array of ids.');
  ids.forEach((id) => {
    if (!(id in CITATIONS)) {
      throw new Error(`Unknown citation id: '${id}'. Add it to scripts/lib/citations.js or fix the typo.`);
    }
  });
}

function resolve(ids) {
  assertValid(ids);
  return ids.map((id) => CITATIONS[id]);
}

function formatBibliography(ids) {
  const resolved = resolve(ids);
  return resolved.map((c) => `${c.author} (${c.year}). ${c.title} ${c.venue}`).join('\n');
}

function forAdvisor(advisorId) {
  const ids = ADVISOR_DEFAULT_CITATIONS[advisorId] || [];
  return resolve(ids);
}

function all() {
  return Object.keys(CITATIONS).map((id) => CITATIONS[id]);
}

function attach(response, advisorId, overrideIds) {
  if (!response || typeof response !== 'object') {
    throw new Error('attachCitations: response must be an object.');
  }
  const ids = Array.isArray(overrideIds) ? overrideIds : (ADVISOR_DEFAULT_CITATIONS[advisorId] || []);
  assertValid(ids);
  return {
    ...response,
    citations: ids,
    citationsBibliography: ids.map((id) => CITATIONS[id])
  };
}

module.exports = {
  CITATIONS,
  ADVISOR_DEFAULT_CITATIONS,
  assertValid,
  resolve,
  formatBibliography,
  forAdvisor,
  all,
  attach
};
