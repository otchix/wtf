import type { DialogScenario } from '../types';

export const dialogScenarios: DialogScenario[] = [
  {
    id: 'cafe-order',
    title: 'Ordering Coffee',
    emoji: '☕',
    partnerName: 'Barista',
    description: 'Practice ordering your favorite coffee in a Russian cafe.',
    turns: [
      {
        ai: { speaker: 'barista', ru: 'Здравствуйте! Что будете заказывать?', en: 'Hello! What will you be ordering?' },
        userOptions: [
          { ru: 'Здравствуйте! Можно мне, пожалуйста, один капучино.', en: 'Hello! Can I have one cappuccino, please.' },
          { ru: 'Добрый день! Я хотел бы латте.', en: 'Good day! I would like a latte.' },
        ],
      },
      {
        ai: { speaker: 'barista', ru: 'Конечно. Большой или маленький?', en: 'Of course. Large or small?' },
        userOptions: [
          { ru: 'Средний, пожалуйста.', en: 'Medium, please.' },
          { ru: 'Большой, пожалуйста.', en: 'Large, please.' },
          { ru: 'Маленький.', en: 'Small.' },
        ],
      },
      {
        ai: { speaker: 'barista', ru: 'С собой или здесь?', en: 'For here or to go?' },
        userOptions: [
          { ru: 'Здесь, пожалуйста.', en: 'Here, please.' },
          { ru: 'С собой.', en: 'To go.' },
        ],
      },
      {
        ai: { speaker: 'barista', ru: 'Хорошо. С вас 350 рублей.', en: 'Okay. That will be 350 rubles.' },
        userOptions: [
          { ru: 'Вот, пожалуйста. Спасибо!', en: 'Here you go. Thank you!' },
          { ru: 'Возьмите, спасибо.', en: 'Take it, thank you.' },
        ],
      },
    ],
    conclusion: { ru: 'Спасибо! Ваш заказ будет готов через минуту.', en: 'Thank you! Your order will be ready in a minute.' },
  },
  {
    id: 'meeting-friend',
    title: 'Meeting a Friend',
    emoji: '👋',
    partnerName: 'Katya',
    description: 'Learn how to greet a friend and make small talk.',
    turns: [
      {
        ai: { speaker: 'friend', ru: 'Привет! Давно не виделись!', en: 'Hi! Long time no see!' },
        userOptions: [
          { ru: 'Привет, Катя! Как дела?', en: 'Hi, Katya! How are you?' },
          { ru: 'Привет! Рад тебя видеть. Как ты?', en: 'Hi! Glad to see you. How are you?' },
        ],
      },
      {
        ai: { speaker: 'friend', ru: 'Всё хорошо, спасибо. А у тебя?', en: 'Everything is good, thanks. And you?' },
        userOptions: [
          { ru: 'Тоже хорошо. Куда ты идёшь?', en: 'Good too. Where are you going?' },
          { ru: 'У меня всё отлично!', en: 'Everything is great with me!' },
        ],
      },
      {
        ai: { speaker: 'friend', ru: 'Я иду в кино. Хочешь со мной?', en: 'I am going to the cinema. Want to come with me?' },
        userOptions: [
          { ru: 'Да, с удовольствием!', en: 'Yes, with pleasure!' },
          { ru: 'Извини, я не могу сейчас.', en: 'Sorry, I can\'t right now.' },
        ],
      },
    ],
    conclusion: { ru: 'Отлично! Тогда пойдём.', en: 'Great! Let\'s go then.' },
  },
  {
    id: 'directions',
    title: 'Asking for Directions',
    emoji: '🗺️',
    partnerName: 'Stranger',
    description: 'Practice asking for and understanding directions to the nearest metro station.',
    turns: [
      {
        ai: { speaker: 'stranger', ru: 'Да, конечно. Слушаю вас.', en: 'Yes, of course. I\'m listening.' },
        userOptions: [
          { ru: 'Извините, вы не подскажете, где здесь метро?', en: 'Excuse me, could you tell me where the metro is?' },
          { ru: 'Простите, как пройти к Красной площади?', en: 'Excuse me, how do I get to Red Square?' },
        ],
      },
      {
        ai: { speaker: 'stranger', ru: 'Идите прямо по этой улице, а потом поверните направо.', en: 'Go straight down this street, and then turn right.' },
        userOptions: [
          { ru: 'Это далеко?', en: 'Is it far?' },
          { ru: 'Спасибо. А где здесь автобусная остановка?', en: 'Thanks. And where is the bus stop?' },
        ],
      },
      {
        ai: { speaker: 'stranger', ru: 'Нет, примерно пять минут пешком.', en: 'No, about a five-minute walk.' },
        userOptions: [
          { ru: 'Большое спасибо!', en: 'Thank you very much!' },
          { ru: 'Понятно, спасибо.', en: 'I see, thank you.' },
        ],
      },
    ],
    conclusion: { ru: 'Пожалуйста! Удачи!', en: 'You\'re welcome! Good luck!' },
  }
];