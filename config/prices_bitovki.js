/**
 * Прайс и коэффициенты для калькулятора «Бытовки / БК» (calc_bitovki).
 * Редактируйте значения здесь — в коде расчётов цены берутся из window.PRICES_BITOVKI.
 */
window.PRICES_BITOVKI = {
  updatedAt: '2026-12-22',

  // Общие коэффициенты и фиксированные ставки
  constants: {
    bkProfColorPrice: 7000,      // Доплата за цветной профлист для блок-контейнера (за 1 модуль)
    noInnerDiscount: -4000,      // Скидка «Без отделки и утепления» (fallback, если не задано в товаре)
    ins100FallbackRatio: 0.2,    // Fallback-коэффициент утепления 100 мм от базовой цены (20%)
    assemblyRateWood: 0.27,      // Сборка на участке для деревянных бытовок (27%)
    assemblyRateBk: 0.5,         // Сборка на участке для блок-контейнеров (50%)
    tax13Multiplier: 1.13,       // Безнал без НДС (+13%)
    tax22Multiplier: 1.22,       // Безнал с НДС (+22%)
    defaultDeposit: 3000,        // Предоплата по умолчанию (руб.)
    deliveryRoundStep: 1000,     // Шаг округления доставки вверх (руб.)
    winWoodExtraDefault: 4000    // Доп. деревянное окно 75x75 (используется и в расчёте КП)
  },

  // Тарифы доставки по точкам отгрузки
  deliveryRates: {
    ramenskoe: { minPrice: 16000, baseKm: 70, extraKmPrice: 120, name: 'Раменское' },
    ovrazhki:  { minPrice: 14500, baseKm: 50, extraKmPrice: 130, name: 'Овражки' },
    kraskovo:  { minPrice: 14500, baseKm: 50, extraKmPrice: 130, name: 'Красково' }
  },

  // База товаров (бытовки и блок-контейнеры) и их базовые цены
  products: {
    wood_2: {
      name: 'Бытовка 2 х 2.3 м (по крыше)', innerDim: '1,7 х 2,1 м', type: 'wood', blocksGift: 4, frameUpgradePrice: 9000,
      outerPrices: { prof: 58000, vagC: 53000, vagB: 62000, imit: 59000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 7000, vagC_in: 9000, vagB_in: 28000, imit_in: 15000, mdf_in: 41500 },
      insulationPrices: { ins50: 0, ins100: 12000, rock50: 10000 }
    },
    wood_3: {
      name: 'Бытовка 3 х 2.3 м (по крыше)', innerDim: '2,7 х 2,1 м', type: 'wood', blocksGift: 4, frameUpgradePrice: 10000,
      outerPrices: { prof: 71000, vagC: 66000, vagB: 77000, imit: 72000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 10000, vagC_in: 12000, vagB_in: 33000, imit_in: 20000, mdf_in: 47000 },
      insulationPrices: { ins50: 0, ins100: 16000, rock50: 15000 }
    },
    wood_4: {
      name: 'Бытовка 4 х 2.3 м (по крыше)', innerDim: '3,7 х 2,1 м', type: 'wood', blocksGift: 4, frameUpgradePrice: 11000,
      outerPrices: { prof: 78000, vagC: 73000, vagB: 86000, imit: 79000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 13000, vagC_in: 15000, vagB_in: 38000, imit_in: 24000, mdf_in: 51000 },
      insulationPrices: { ins50: 0, ins100: 16000, rock50: 18000 }
    },
    wood_5: {
      name: 'Бытовка 5 х 2.3 м (по крыше)', innerDim: '4,7 х 2,1 м', type: 'wood', blocksGift: 6, frameUpgradePrice: 11000,
      outerPrices: { prof: 86000, vagC: 81000, vagB: 96000, imit: 88000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 16000, vagC_in: 21000, vagB_in: 46000, imit_in: 28000, mdf_in: 59000 },
      insulationPrices: { ins50: 0, ins100: 18000, rock50: 22000 }
    },
    wood_6: {
      name: 'Бытовка 6 х 2.3 м (по крыше)', innerDim: '5,7 х 2,1 м', type: 'wood', blocksGift: 6, frameUpgradePrice: 12000,
      outerPrices: { prof: 88000, vagC: 83000, vagB: 101000, imit: 89000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 18000, vagC_in: 22000, vagB_in: 50000, imit_in: 31000, mdf_in: 65000 },
      insulationPrices: { ins50: 0, ins100: 19000, rock50: 24000 }
    },
    wood_7: {
      name: 'Бытовка 7 х 2.3 м (по крыше)', innerDim: '6,7 х 2,1 м', type: 'wood', blocksGift: 8, frameUpgradePrice: 13000,
      outerPrices: { prof: 112000, vagC: 107000, vagB: 122000, imit: 114000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 21000, vagC_in: 23000, vagB_in: 58000, imit_in: 33000, mdf_in: 65000 },
      insulationPrices: { ins50: 0, ins100: 23000, rock50: 30000 }
    },
    bk_3: {
      name: 'Блок-контейнер 3 х 2.4 м', innerDim: '2,8 х 2,2 м', type: 'bk', blocksGift: 4, frameUpgradePrice: 0,
      outerPrices: { prof: 94000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 13000, vagC_in: 12000, vagB_in: 33000, imit_in: 20000, mdf_in: 47000 },
      insulationPrices: { ins50: 0, ins100: 16000, rock50: 16000 }
    },
    bk_4: {
      name: 'Блок-контейнер 4 х 2.4 м', innerDim: '3,8 х 2,2 м', type: 'bk', blocksGift: 4, frameUpgradePrice: 0,
      outerPrices: { prof: 99000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 13000, vagC_in: 15000, vagB_in: 38000, imit_in: 24000, mdf_in: 51000 },
      insulationPrices: { ins50: 0, ins100: 16000, rock50: 18000 }
    },
    bk_5: {
      name: 'Блок-контейнер 5 х 2.4 м', innerDim: '4,8 х 2,2 м', type: 'bk', blocksGift: 6, frameUpgradePrice: 0,
      outerPrices: { prof: 104000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 17000, vagC_in: 21000, vagB_in: 46000, imit_in: 28000, mdf_in: 59000 },
      insulationPrices: { ins50: 0, ins100: 18000, rock50: 22000 }
    },
    bk_6: {
      name: 'Блок-контейнер 5.85 х 2.4 х 2.4 м', innerDim: '5,65 х 2,2 м', type: 'bk', blocksGift: 6, frameUpgradePrice: 0,
      outerPrices: { prof: 109000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 18000, vagC_in: 22000, vagB_in: 50000, imit_in: 31000, mdf_in: 65000 },
      insulationPrices: { ins50: 0, ins100: 19000, rock50: 24000 }
    },
    bk_7: {
      name: 'Блок-контейнер 7 х 2.4 м', innerDim: '6,8 х 2,2 м', type: 'bk', blocksGift: 8, frameUpgradePrice: 0,
      outerPrices: { prof: 136000 },
      innerPricesMap: { org_in: 0, none_in: -4000, osb_in: 23000, vagC_in: 23000, vagB_in: 58000, imit_in: 33000, mdf_in: 65000 },
      insulationPrices: { ins50: 0, ins100: 23000, rock50: 30000 }
    }
  },

  // Цены дополнительных опций, зависящие от размера конструкции
  extraPricesBySize: {
    osb_floor_12: { '_7': 7000, '_6': 6000, '_5': 6000, '_4': 5000, wood_3: 4000, bk_3: 3000, wood_2: 3000 },
    osb_ceil_9:   { '_7': 7000, '_6': 6000, '_5': 6000, '_4': 5000, wood_3: 4000, bk_3: 3000, wood_2: 3000 },
    metal_bottom: { '_7': 18500, '_6': 17000, '_5': 16000, '_4': 14000, '_3': 13000, fallback: 13000 },
    proflist_bottom: { '_7': 10000, '_6': 9000, '_5': 8000, '_4': 7000, '_3': 6000, fallback: 6000 },
    linoleum:     { '_7': 14000, '_6': 12000, '_5': 10000, '_4': 8000, '_3': 7000, fallback: 7000 }
  },

  // Дополнительные опции по категориям
  extraCategories: [
    {
      catId: 'windows',
      catName: 'Окна и ставни',
      items: [
        { id: 'win_none', name: 'Без окон', price: 0 },
        { id: 'win_wood_extra', name: 'Окно деревянное дополнительное (75х75)', price: 4000 },
        { id: 'win_wood_50', name: 'Окно деревянное 50х50', price: 3000 },
        { id: 'win_pvc_50', name: 'Окно ПВХ 50х50 поворотное', price: 6000 },
        { id: 'win_pvc_90', name: 'Окно ПВХ 90х60 поворотно-откидное', price: 10000 },
        { id: 'win_pvc_100', name: 'Окно ПВХ 100х100 поворотно-откидное', price: 12000 },
        { id: 'win_opening', name: 'Проем под окно', price: 3000 },
        { id: 'win_shutters', name: 'Ставни на окна', price: 4500 }
      ]
    },
    {
      catId: 'doors',
      catName: 'Двери и вход',
      items: [
        { id: 'door_metal_ru', name: 'Дверь металлическая заводская Россия', price: 16000, autoHeight: true },
        { id: 'door_wood_extra', name: 'Дверь деревянная дополнительная', price: 3000 },
        { id: 'door_mdf', name: 'Дверь деревянная МДФ, филенчатая', price: 12000 },
        { id: 'height_increase', name: 'Увеличение высоты до 217 мм внутри (для метал. двери)', price: 11000 },
        { id: 'gates_2door', name: 'Ворота в бытовке из 2 дверей', price: 5000 },
        { id: 'door_opening', name: 'Проем под дверь', price: 3000 }
      ]
    },
    {
      catId: 'partitions',
      catName: 'Перегородки (все с дверью 70 см)',
      items: [
        { id: 'wall_door_org', name: 'Перегородка (оргалит) в комплекте с дверью 70 см', price: 7000 },
        { id: 'wall_door_osb', name: 'Перегородка (ОСБ) в комплекте с дверью 70 см', price: 8000 },
        { id: 'wall_door_vagC', name: 'Перегородка (Вагонка С) в комплекте с дверью 70 см', price: 9000 },
        { id: 'wall_door_vagB', name: 'Перегородка Вагонка В в комплекте с дверью 70 см', price: 12000 },
        { id: 'wall_door_imit', name: 'Перегородка Имитация С с дверью 70 см', price: 11000 },
        { id: 'wall_door_mdf', name: 'Перегородка МДФ с дверью МДФ 70 см', price: 26000 }
      ]
    },
    {
      catId: 'floors_protection',
      catName: 'Полы, потолки и защита',
      items: [
        { id: 'solid_subfloor', name: 'Сплошной черновой пол', price: 7000 },
        { id: 'osb_floor_12', name: 'ОСБ 12мм на пол', price: 6000 },
        { id: 'osb_ceil_9', name: 'ОСБ 9мм на потолок', price: 6000 },
        { id: 'linoleum', name: 'Полукоммерческий линолеум', price: 7000 },
        { id: 'rodent_net', name: 'Сетка от грызунов', price: 10000 },
        { id: 'metal_bottom', name: 'Закрыть дно металлическим листом 0.6 мм', price: 13000 },
        { id: 'proflist_bottom', name: 'Закрыть дно профлистом', price: 6000 }
      ]
    },
    {
      catId: 'painting',
      catName: 'Обработка и покраска',
      items: [
        { id: 'paint_antiseptic_bot', name: 'Покраска антисептиком дна бытовки', price: 4000 },
        { id: 'paint_antiseptic_floor', name: 'Покраска антисептиком пола в бытовке', price: 4000 },
        { id: 'paint_oil_all', name: 'Покраска масляной краской (1 слой) ВСЯ', price: 7000 },
        { id: 'paint_oil_corners', name: 'Покраска масляной краской (1 слой) КОСЫНКИ', price: 2000 }
      ]
    },
    {
      catId: 'electric',
      catName: 'Электрика и генераторы',
      items: [
        { id: 'electric_no_conn', name: 'Электрика без подключения (патрон, выключатель, розетка, автомат, коробка-распределитель)', price: 5000 },
        { id: 'electric_with_conn', name: 'Электрика с подключением (светодиодный светильник, выключатель, розетка, автомат, коробка-распределитель)', price: 9000 },
        { id: 'generator_site', name: 'Генератор на участок', price: 5000 }
      ]
    },
    {
      catId: 'roof_modules',
      catName: 'Кровля, модули и террасы',
      items: [
        { id: 'roof_colored', name: 'Крыша цветная (не оцинкованная)', price: 4000 },
        { id: 'roof_slope_length', name: 'Крыша скат по длине', price: 12000 },
        { id: 'veranda_pm', name: 'Веранда за 1 погонный метр', price: 14000, onlyWood: true },
        { id: 'veranda_pm_podshiv', name: 'Веранда за 1 пог. метр с подшивом', price: 17000, onlyWood: true },
        { id: 'veranda_imit_pm', name: 'Веранда Имитация за 1 погонный метр', price: 16000, onlyWood: true },
        { id: 'veranda_imit_podshiv', name: 'Веранда Имитация за 1 пог. метр с подшивом', price: 19000, onlyWood: true },
        { id: 'join_modules_wood', name: 'Соединение модулей', price: 24000 },
        { id: 'join_modules_bk', name: 'Соединение модулей БК', price: 30000 },
        { id: 'assembly_site', name: 'Сборка на участке', price: 0 }
      ]
    },
    {
      catId: 'furniture_sanitary',
      catName: 'Мебель, ступени, блоки и сантехника',
      items: [
        { id: 'bed_1tier', name: 'Кровать 1 ярус (2х0.8 м)', price: 3000 },
        { id: 'bed_2tier', name: 'Кровать 2 яруса (2х0.8 м)', price: 4000 },
        { id: 'extra_steps', name: 'Дополнительные ступени', price: 2000 },
        { id: 'extra_block_item', name: 'Дополнительные блоки (за 1 шт.)', price: 300 },
        { id: 'ruberoide_block', name: 'Рубероид на бетонный блок (за 1 шт.)', price: 200 },
        { id: 'wc_standard', name: 'Туалет 1х1х2 м', price: 14000 },
        { id: 'wc_shower', name: 'Туалет-душ 1х2х2 м', price: 26000 },
        { id: 'wc_prof', name: 'Туалет в профлисте 1х1х2 м', price: 19000 },
        { id: 'wc_house_painted', name: 'Туалет домиком крашеный', price: 23000 },
        { id: 'wc_shower_painted', name: 'Туалет-душ крашеный', price: 28000 }
      ]
    },
    {
      catId: 'custom',
      catName: 'Своя позиция (произвольные допы)',
      items: [
        { id: 'custom_1', name: 'Своя позиция 1', price: 0, isCustom: true },
        { id: 'custom_2', name: 'Своя позиция 2', price: 0, isCustom: true },
        { id: 'custom_3', name: 'Своя позиция 3', price: 0, isCustom: true }
      ]
    }
  ]
};
