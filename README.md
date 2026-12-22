# Профбюро института №8 МАИ

Интерактивный одностраничный сайт Профбюро обучающихся института №8 МАИ.

**Live demo:** [sofasol.github.io/pb8-mai-site](https://sofasol.github.io/pb8-mai-site/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=111)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-1710BB?style=flat-square)

## О проекте

Лендинг объединяет ключевую информацию для студентов института №8: направления поддержки, ближайшие события, состав команды, ответы на частые вопросы и интерактивную заявку на вступление. Интерфейс построен на единой дизайн-системе с поддержкой светлой и тёмной тем и полностью работает на стороне клиента.

## Основные возможности

- **Оформление и анимации** — переключение светлой/тёмной тем (с сохранением в `localStorage`), индикатор прокрутки, 3D-tilt карточек, отключаемый снегопад на `Canvas`.
- **Направления и поддержка** — живой поиск, фильтрация по категориям и модальные карточки с пошаговыми инструкциями.
- **Интерактивные разделы** — блок настроения, афиши событий с детальным просмотром, команда с фильтром по комиссиям и FAQ-аккордеон.
- **Вступление (демо-режим)** — форма с валидацией и мини-квиз по подбору комиссии; данные не отправляются на сервер.
- **Адаптивность и доступность** — корректное отображение на десктопе и мобильных устройствах, учёт `prefers-reduced-motion` и `aria`-атрибуты.

## Структура проекта

```text
.
├── index.html   # Разметка и модальные окна
├── styles.css   # Темы, дизайн-токены, сетки и адаптив
├── app.js       # Интерактивная логика без сторонних библиотек
└── assets/      # Изображения, логотип, иконка и фото команды
```

## Локальный просмотр

Откройте `index.html` в браузере или запустите локальный сервер:

```bash
python3 -m http.server 8000
```

После запуска сайт доступен по адресу `http://localhost:8000`.

## Технологии

- Семантический HTML5
- CSS3 (Custom Properties, Grid, Flexbox, стеклянные эффекты и анимации)
- Vanilla JavaScript (ES6+, Canvas API, Intersection Observer)
- Шрифты: [Montserrat](https://fonts.google.com/specimen/Montserrat) и [Manrope](https://fonts.google.com/specimen/Manrope) (Google Fonts)
