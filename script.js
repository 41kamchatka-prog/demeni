(function () {
  'use strict';

  // Ключ Pixabay: получите бесплатно на https://pixabay.com/api/docs/ (логин → API)
  const PIXABAY_API_KEY = '54769452-d40756381d52c71df461770ca';

  const FORM = document.getElementById('calculator');
  const PET_TYPE_RADIOS = document.querySelectorAll('input[name="petType"]');
  const DOG_BREED_SECTION = document.getElementById('dogBreedSection');
  const PET_AGE_INPUT = document.getElementById('petAge');
  const RESULT_BLOCK = document.getElementById('result');
  const RESULT_TEXT = document.getElementById('resultText');
  const RESULT_DETAIL = document.getElementById('resultDetail');
  const RESULT_IMAGE_WRAP = document.getElementById('resultImageWrap');
  const RESULT_IMAGE = document.getElementById('resultImage');

  /**
   * Расчёт возраста кошки в человеческих годах.
   * 1-й год = 15 лет, 2-й год = +9 лет, каждый последующий = +4 года.
   */
  function catAgeToHuman(age) {
    if (age <= 0) return 0;
    if (age <= 1) return 15 * age;
    if (age <= 2) return 15 + 9 * (age - 1);
    return 15 + 9 + (age - 2) * 4; // 24 + (age - 2) * 4
  }

  /**
   * Расчёт возраста собаки в человеческих годах.
   * 1-й год = 15 лет, 2-й год = +9 лет, далее зависит от размера:
   * мелкие +4 года/год, средние +5.5, крупные +7.5.
   */
  function dogAgeToHuman(age, size) {
    if (age <= 0) return 0;
    const multipliers = { small: 4, medium: 5.5, large: 7.5 };
    const addPerYear = multipliers[size] || 5.5;
    if (age <= 1) return 15 * age;
    if (age <= 2) return 15 + 9 * (age - 1);
    return 24 + (age - 2) * addPerYear;
  }

  function getPetType() {
    return document.querySelector('input[name="petType"]:checked').value;
  }

  function getDogSize() {
    const el = document.querySelector('input[name="dogSize"]:checked');
    return el ? el.value : 'medium';
  }

  function getPetGender() {
    const el = document.querySelector('input[name="petGender"]:checked');
    return el ? el.value : 'male';
  }

  function toggleDogBreedSection() {
    const isDog = getPetType() === 'dog';
    DOG_BREED_SECTION.hidden = !isDog;
  }

  function formatAge(years) {
    const int = Math.floor(years);
    const frac = years - int;
    if (frac < 0.01) return int + ' ' + pluralYears(int);
    return years.toFixed(1).replace('.', ',') + ' ' + pluralYears(years);
  }

  function pluralYears(n) {
    n = Math.floor(n);
    if (n % 10 === 1 && n % 100 !== 11) return 'год';
    if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'года';
    return 'лет';
  }

  function pluralHumanYears(n) {
    const x = Math.floor(n);
    if (x % 10 === 1 && x % 100 !== 11) return 'год';
    if (x % 10 >= 2 && x % 10 <= 4 && (x % 100 < 10 || x % 100 >= 20)) return 'года';
    return 'лет';
  }

  /** Формат возраста для вывода: целое без ",0" (28 лет); при < 1 — "меньше 1 года". */
  function formatHumanAgeDisplay(years) {
    if (years < 1) return 'меньше 1 года';
    const rounded = Math.round(years * 10) / 10;
    const isWhole = rounded % 1 === 0;
    const numStr = isWhole ? String(Math.round(rounded)) : rounded.toFixed(1).replace('.', ',');
    return numStr + ' ' + pluralHumanYears(rounded);
  }

  /** Подбор запроса для Pixabay по полу и возрасту; возраст в запросе; только фото с улыбкой. */
  function getPixabayQuery(gender, humanAge) {
    const age = Math.floor(humanAge);
    const ageYears = age + ' years';
    const smile = ' smile';
    const isFemale = gender === 'female';
    // Ребёнок (1–11)
    if (age >= 1 && age <= 11) {
      return (isFemale ? 'child girl' : 'child boy') + ' ' + ageYears + ' portrait' + smile;
    }
    // Подросток (12–17)
    if (age >= 12 && age <= 17) {
      return (isFemale ? 'teen girl' : 'teen boy') + ' ' + ageYears + ' teenager portrait' + smile;
    }
    // Молодой взрослый (18–34)
    if (age >= 18 && age <= 34) {
      return (isFemale ? 'young woman' : 'young man') + ' ' + ageYears + ' portrait' + smile;
    }
    // Взрослый (35–49)
    if (age >= 35 && age <= 49) {
      return (isFemale ? 'woman adult' : 'man adult') + ' ' + ageYears + ' portrait' + smile;
    }
    // Пожилой (50+)
    if (age >= 50) {
      return (isFemale ? 'elderly woman' : 'elderly man') + ' ' + ageYears + ' senior portrait' + smile;
    }
    // Меньше 1 года
    return (isFemale ? 'woman' : 'man') + ' portrait' + smile;
  }

  function fetchPixabayImage(gender, humanAge) {
    if (!PIXABAY_API_KEY) {
      RESULT_IMAGE_WRAP.hidden = true;
      return;
    }
    const q = getPixabayQuery(gender, humanAge);
    const url = 'https://pixabay.com/api/?key=' + encodeURIComponent(PIXABAY_API_KEY) +
      '&q=' + encodeURIComponent(q) +
      '&image_type=photo&category=people&safesearch=true&per_page=8';
    RESULT_IMAGE_WRAP.hidden = true;
    RESULT_IMAGE.removeAttribute('src');
    fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.hits && data.hits.length > 0) {
          var hit = data.hits[Math.floor(Math.random() * Math.min(4, data.hits.length))];
          RESULT_IMAGE.src = hit.webformatURL || hit.previewURL;
          RESULT_IMAGE.alt = 'Образ человека в возрасте примерно ' + Math.round(humanAge) + ' лет';
          RESULT_IMAGE_WRAP.hidden = false;
          RESULT_IMAGE.onload = function () {
            RESULT_BLOCK.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
        }
      })
      .catch(function () { RESULT_IMAGE_WRAP.hidden = true; });
  }

  function showResult(petType, petAge, humanAge, gender) {
    const petLabel = petType === 'cat' ? 'кошки' : 'собаки';
    const ageStr = formatAge(petAge);
    const humanStr = formatHumanAgeDisplay(humanAge);

    RESULT_TEXT.textContent =
      'Вашему питомцу в пересчёте на человеческие годы: примерно ' + humanStr + '.';
    RESULT_DETAIL.textContent =
      'Возраст ' + petLabel + ' ' + ageStr + ' соответствует примерно ' + humanStr + ' человека.';
    RESULT_BLOCK.hidden = false;
    RESULT_BLOCK.scrollIntoView({ behavior: 'smooth', block: 'start' });
    fetchPixabayImage(gender, humanAge);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const ageRaw = parseFloat(PET_AGE_INPUT.value.replace(',', '.'), 10);
    if (Number.isNaN(ageRaw) || ageRaw <= 0 || ageRaw > 30) {
      PET_AGE_INPUT.setCustomValidity('Введите возраст от 0,1 до 30 лет');
      PET_AGE_INPUT.reportValidity();
      return;
    }
    PET_AGE_INPUT.setCustomValidity('');

    const petType = getPetType();
    const gender = getPetGender();
    let humanAge;
    if (petType === 'cat') {
      humanAge = catAgeToHuman(ageRaw);
    } else {
      humanAge = dogAgeToHuman(ageRaw, getDogSize());
    }
    showResult(petType, ageRaw, humanAge, gender);
  }

  PET_TYPE_RADIOS.forEach(function (radio) {
    radio.addEventListener('change', toggleDogBreedSection);
  });

  toggleDogBreedSection();
  FORM.addEventListener('submit', handleSubmit);
})();
