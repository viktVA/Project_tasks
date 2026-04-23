import CONFIG from './config.js';

export class AppealApi {
    async loadList() {
        try {
            const response = await fetch(CONFIG.MAIN_API);
            if (!response.ok) throw new Error(`Сервер вернул ${response.status}`);
            const listTasks = await response.json();
            if (!Array.isArray(listTasks)) throw new Error(`Ошибка при парсинге`);
            return listTasks;
        } catch (er) {
            throw new Error(`Ошибка загрузки: ${er.message}`);
        }
    }
}
