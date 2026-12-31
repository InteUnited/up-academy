import { PORTAL } from './strings.js?v=f6f4acf79f';
// English / Russian dictionary for every screen of the portal.
// Add a key in both languages; use {name} placeholders for values.
export const DICT = {
  en: {
    lang_switch: 'Русский', lang_switch_title: 'Translate to Russian',
    app_name: 'UP Academy', tagline: 'Doors | Bathroom Vanities | Kitchens | Floors',
    logout: 'Sign out', role_staff: 'Employee', role_admin: 'Admin',

    // login
    login_title: 'Sign in to UP Academy', username: 'Username', password: 'Password', sign_in: 'Sign in',
    err_invalid_credentials: 'Wrong username or password.', err_too_many_attempts: 'Too many attempts. Try again in 15 minutes.',
    err_network: 'Can’t reach the server. Check your connection and try again.', err_not_connected: 'This site is not connected to its Google Sheet yet.', err_not_set_up: 'The Google Sheet is not set up yet. Run “setup” in its script.',

    // generic
    next: 'Next', cancel: 'Cancel', save: 'Save', submit: 'Submit', close: 'Close',
    edit: 'Edit',
    err_required: 'This field is required.',

    err_generic: 'Something went wrong. Please try again.',
    err_fix_fields: 'Please fix the highlighted fields.', none: '—',

    col_status: 'Status',

    // users
    users_title: 'Users', users_sub: 'People and roles.', add_user: 'Add user', name: 'Full name', roles: 'Role',
    active: 'Active', disabled: 'Disabled', set_password: 'Set new password', enable: 'Enable', disable: 'Disable',
    err_username_taken: 'That username is already used.', err_invalid_user: 'Fill in all fields. Password needs 8+ characters.',
    err_password_too_short: 'Password needs at least 8 characters.', err_cannot_demote_self: 'You cannot remove your own admin access.',
    demo_title: 'Demo version.', demo_banner: 'Everything is saved only in this browser — other people can’t see it.', demo_reset: 'Reset demo',
    demo_reset_confirm: 'Delete all demo progress and users in this browser and start over?', demo_accounts: 'Demo accounts',
    toast_saved: 'Saved.', change_my_password: 'Change my password', current_password: 'Current password', new_password: 'New password',
  },

  ru: {
    lang_switch: 'English', lang_switch_title: 'Перевести на английский',
    app_name: 'UP Academy', tagline: 'Двери | Мебель для ванной | Кухни | Полы',
    logout: 'Выйти', role_staff: 'Сотрудник', role_admin: 'Админ',

    login_title: 'Вход в UP Academy', username: 'Логин', password: 'Пароль', sign_in: 'Войти',
    err_invalid_credentials: 'Неверный логин или пароль.', err_too_many_attempts: 'Слишком много попыток. Повторите через 15 минут.',
    err_network: 'Нет связи с сервером. Проверьте интернет и повторите.', err_not_connected: 'Сайт ещё не подключён к Google-таблице.', err_not_set_up: 'Google-таблица ещё не настроена. Запустите «setup» в её скрипте.',

    next: 'Далее', cancel: 'Отмена', save: 'Сохранить', submit: 'Отправить', close: 'Закрыть',
    edit: 'Изменить',
    err_required: 'Заполните это поле.',

    err_generic: 'Что-то пошло не так. Попробуйте ещё раз.',
    err_fix_fields: 'Исправьте выделенные поля.', none: '—',

    col_status: 'Статус',

    users_title: 'Пользователи', users_sub: 'Кто может отправлять, одобрять и проводить формы.', add_user: 'Добавить пользователя', name: 'ФИО', roles: 'Роль',
    active: 'Активен', disabled: 'Отключён', set_password: 'Задать новый пароль', enable: 'Включить', disable: 'Отключить',
    err_username_taken: 'Этот логин уже занят.', err_invalid_user: 'Заполните все поля. Пароль – минимум 8 символов, нужна хотя бы одна роль.',
    err_password_too_short: 'Пароль должен быть не короче 8 символов.', err_cannot_demote_self: 'Нельзя снять права администратора с самого себя.',
    demo_title: 'Демо-версия.', demo_banner: 'Все данные хранятся только в этом браузере — другие их не видят.', demo_reset: 'Сбросить демо',
    demo_reset_confirm: 'Удалить весь демо-прогресс и пользователей в этом браузере и начать заново?', demo_accounts: 'Демо-аккаунты',
    toast_saved: 'Сохранено.', change_my_password: 'Сменить мой пароль', current_password: 'Текущий пароль', new_password: 'Новый пароль',
  },
};

Object.assign(DICT.en, PORTAL.en);
Object.assign(DICT.ru, PORTAL.ru);
