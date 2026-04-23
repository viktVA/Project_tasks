import CONFIG from './config.js';
import { AppealApi } from './api.js';

export class Database {
    #api;
    #listTasks = new Map();
    #lastId;

    constructor() {
        this.#api = new AppealApi();
    }

    static async create() {
        const db = new Database();
        await db.#init();
        return db;
    }

    async #init() {
        const list = await this.#api.loadList();
        this.#initMap(list);
    }

    showList() {
        return new Map(this.#listTasks);
    }

    addTask(title, completed, priority = 0) {
        if (typeof title !== 'string' || title.trim() === '')
            throw new Error('название задачи неправильного формата');
        if (typeof completed !== 'boolean')
            throw new Error('статус задачи неправильного формата');
        if (typeof priority !== 'number' || priority < 0 || priority > 2)
            throw new Error('приоритет задачи неправильного формата');

        this.#lastId++;
        this.#listTasks.set(this.#lastId, CONFIG.FORMAT({ title, completed, priority }));
        return this.#lastId;
    }

    removeTask(id) {
        if (typeof id !== 'number' || id <= 0)
            throw new Error('номер задачи отрицательный либо неправильного формата');
        if (this.findTask(id) === undefined)
            throw new Error('задача с таким id не существует');

        if (id === this.#lastId) {
            this.#listTasks.delete(id);
            const lastId = this.#findLastId();
            this.#lastId = lastId !== undefined ? lastId : 0;
        } else {
            this.#listTasks.delete(id);
        }
    }

    updateState(id) {
        if (!this.findTask(id)) throw new Error('задача с таким id не существует');
        const task = this.#listTasks.get(id);
        if (task.completed === true) return false;
        this.#listTasks.set(id, CONFIG.FORMAT({ title: task.title, completed: true, priority: task.priority }));
        return true;
    }

    findTask(id) {
        return this.#listTasks.get(id);
    }

    #findLastId() {
        const keys = Array.from(this.#listTasks.keys());
        return keys.length > 0 ? keys[keys.length - 1] : undefined;
    }

    #initMap(array) {
        for (const task of array) {
            this.#listTasks.set(+task.id, CONFIG.FORMAT(task));
            if (this.#lastId === undefined || this.#lastId < +task.id) {
                this.#lastId = +task.id;
            }
        }
    }
}
