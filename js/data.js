// Дані абетки. Щоб змінити слово чи картинку, відредагуй потрібний рядок.
// Формат: [велика, мала, назва букви, слово, позиція букви у слові (з нуля), файл у assets/pictures]
// Озвучка береться за номером рядка: assets/audio/uk-01.mp3 і assets/audio/game-uk-01.mp3 для першої букви.
// Цей файл читає і сторінка, і sw.js (щоб знати, що зберегти для роботи без інтернету).
const LETTER_ROWS = {
  uk: [
    ['А', 'а', 'А', 'авокадо', 0, '1f951.svg'],
    ['Б', 'б', 'Бе', 'банан', 0, '1f34c.svg'],
    ['В', 'в', 'Ве', 'ведмідь', 0, '1f43b.svg'],
    ['Г', 'г', 'Ге', 'груша', 0, '1f350.svg'],
    ['Ґ', 'ґ', 'Ґе', 'ґудзик', 0, 'custom-button.svg'],
    ['Д', 'д', 'Де', 'диня', 0, '1f348.svg'],
    ['Е', 'е', 'Е', 'ескімо', 0, '1f366.svg'],
    ['Є', 'є', 'Є', 'єнот', 0, '1f99d.svg'],
    ['Ж', 'ж', 'Же', 'жираф', 0, '1f992.svg'],
    ['З', 'з', 'Зе', 'зебра', 0, '1f993.svg'],
    ['И', 'и', 'И', 'мишка', 1, '1f401.svg'],
    ['І', 'і', 'І', 'індик', 0, '1f983.svg'],
    ['Ї', 'ї', 'Ї', 'їжачок', 0, '1f994.svg'],
    ['Й', 'й', 'Йот', 'йогурт', 0, 'custom-yogurt.svg'],
    ['К', 'к', 'Ка', 'котик', 0, '1f431.svg'],
    ['Л', 'л', 'Ел', 'лимон', 0, '1f34b.svg'],
    ['М', 'м', 'Ем', 'мавпа', 0, '1f435.svg'],
    ['Н', 'н', 'Ен', 'носоріг', 0, '1f98f.svg'],
    ['О', 'о', 'О', 'овечка', 0, '1f411.svg'],
    ['П', 'п', 'Пе', 'пес', 0, '1f415.svg'],
    ['Р', 'р', 'Ер', 'ракета', 0, '1f680.svg'],
    ['С', 'с', 'Ес', 'сонце', 0, '2600.svg'],
    ['Т', 'т', 'Те', 'тигр', 0, '1f42f.svg'],
    ['У', 'у', 'У', 'уж', 0, '1f40d.svg'],
    ['Ф', 'ф', 'Еф', 'фламінго', 0, '1f9a9.svg'],
    ['Х', 'х', 'Ха', 'хліб', 0, '1f35e.svg'],
    ['Ц', 'ц', 'Це', 'цибуля', 0, '1f9c5.svg'],
    ['Ч', 'ч', 'Че', 'черепаха', 0, '1f422.svg'],
    ['Ш', 'ш', 'Ша', 'шапка', 0, '1f3a9.svg'],
    ['Щ', 'щ', 'Ща', 'щеня', 0, '1f436.svg'],
    ['Ь', 'ь', 'М’який знак', 'олівець', 6, '270f.svg'],
    ['Ю', 'ю', 'Ю', 'юла', 0, 'custom-top.svg'],
    ['Я', 'я', 'Я', 'яблуко', 0, '1f34e.svg'],
  ],
  en: [
    ['A', 'a', 'A', 'Apple', 0, '1f34e.svg'],
    ['B', 'b', 'B', 'Bear', 0, '1f9f8.svg'],
    ['C', 'c', 'C', 'Cat', 0, '1f431.svg'],
    ['D', 'd', 'D', 'Dog', 0, '1f436.svg'],
    ['E', 'e', 'E', 'Elephant', 0, '1f418.svg'],
    ['F', 'f', 'F', 'Fish', 0, '1f41f.svg'],
    ['G', 'g', 'G', 'Grapes', 0, '1f347.svg'],
    ['H', 'h', 'H', 'House', 0, '1f3e0.svg'],
    ['I', 'i', 'I', 'Ice cream', 0, '1f366.svg'],
    ['J', 'j', 'J', 'Juice', 0, '1f9c3.svg'],
    ['K', 'k', 'K', 'Kite', 0, '1fa81.svg'],
    ['L', 'l', 'L', 'Lion', 0, '1f981.svg'],
    ['M', 'm', 'M', 'Moon', 0, '1f319.svg'],
    ['N', 'n', 'N', 'Nose', 0, '1f443.svg'],
    ['O', 'o', 'O', 'Orange', 0, '1f34a.svg'],
    ['P', 'p', 'P', 'Penguin', 0, '1f427.svg'],
    ['Q', 'q', 'Q', 'Queen', 0, '1f478.svg'],
    ['R', 'r', 'R', 'Rabbit', 0, '1f430.svg'],
    ['S', 's', 'S', 'Sun', 0, '2600.svg'],
    ['T', 't', 'T', 'Tiger', 0, '1f42f.svg'],
    ['U', 'u', 'U', 'Umbrella', 0, '2614.svg'],
    ['V', 'v', 'V', 'Violin', 0, '1f3bb.svg'],
    ['W', 'w', 'W', 'Whale', 0, '1f433.svg'],
    ['X', 'x', 'X', 'Xylophone', 0, 'custom-xylophone.svg'],
    ['Y', 'y', 'Y', 'Yo-yo', 0, '1fa80.svg'],
    ['Z', 'z', 'Z', 'Zebra', 0, '1f993.svg'],
  ],
};

const PRAISE_TEXTS = {
  uk: ['Чудово!', 'Молодець!', 'Правильно!', 'Супер!'],
  en: ['Great job!', 'Well done!', 'You got it!', 'Awesome!'],
};

// Картинки, які дитина може назвати й іншим словом: мишка — на М, щеня — це й пес, і собака.
// У грі «Знайди картинку» така картинка не з'являється поруч із буквою зі списку, щоб відповідь була одна.
const OTHER_NAMES = {
  uk: {
    'мишка': 'М', 'олівець': 'ОК', 'пес': 'ЩС', 'щеня': 'ПС', 'уж': 'ЗГ', 'юла': 'ДВ', 'шапка': 'КЦ',
    'ескімо': 'М', 'овечка': 'Б', 'диня': 'К', 'йогурт': 'СН',
  },
  en: { 'Bear': 'T', 'Queen': 'PG', 'Dog': 'P', 'Cat': 'K', 'Rabbit': 'B', 'Violin': 'F', 'Juice': 'D' },
};

function buildAlphabet(lang) {
  return LETTER_ROWS[lang].map(([upper, lower, spokenName, word, targetIndex, picture], i) => {
    const number = String(i + 1).padStart(2, '0');
    return {
      id: `${lang}-${number}`,
      upper,
      lower,
      spokenName,
      word,
      targetIndex,
      color: i % 4,
      otherNames: OTHER_NAMES[lang][word] || '',
      picture: `assets/pictures/${picture}`,
      audio: `assets/audio/${lang}-${number}.mp3`,
      promptAudio: `assets/audio/game-${lang}-${number}.mp3`,
    };
  });
}

const ALPHABETS = { uk: buildAlphabet('uk'), en: buildAlphabet('en') };

const PRAISES = {
  uk: PRAISE_TEXTS.uk.map((text, i) => ({ text, audio: `assets/audio/praise-uk-${i}.mp3` })),
  en: PRAISE_TEXTS.en.map((text, i) => ({ text, audio: `assets/audio/praise-en-${i}.mp3` })),
};
