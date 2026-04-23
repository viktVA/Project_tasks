import CONFIG from './config.js';
import { FilterList } from './filter.js';

export class UI {
    #db;
    #filter = new FilterList();
    #taskList;
    #messageEl;
    #msgTimer;

    constructor(db) {
        this.#db       = db;
        this.#taskList = document.getElementById('task-list');
        this.#messageEl = document.getElementById('message');
    }

    // ---- public commands ----

    showAll() {
        this.renderList(this.#toArray(this.#db.showList()));
    }

    filterByPriority(descending) {
        const sorted = this.#filter.priorityTask(this.#toArray(this.#db.showList()), descending);
        this.renderList(sorted);
    }

    addTask(title, completed, priority) {
        this.#db.addTask(title, completed, priority);
        this.showMessage('Задача успешно добавлена!');
        this.showAll();
    }

    deleteTask(id) {
        this.#db.removeTask(id);
        this.showMessage(`Задача #${id} удалена`);
        this.showAll();
    }

    findTask(id) {
        const task = this.#db.findTask(id);
        if (!task) {
            this.showMessage(`Задача #${id} не найдена`, 'error');
            this.#taskList.innerHTML = '<p class="hint">Задача не найдена</p>';
        } else {
            this.renderList([{ id, ...task }]);
        }
    }

    doneTask(id) {
        const updated = this.#db.updateState(id);
        if (!updated) {
            this.showMessage(`Задача #${id} уже выполнена`, 'error');
        } else {
            this.showMessage(`Задача #${id} отмечена выполненной`);
            this.showAll();
        }
    }

    // ---- render ----

    renderList(tasks) {
        if (tasks.length === 0) {
            this.#taskList.innerHTML = '<p class="hint">Задачи не найдены</p>';
            return;
        }
        this.#taskList.innerHTML = tasks.map(t => this.#cardHTML(t)).join('');
    }

    showMessage(text, type = 'success') {
        this.#messageEl.textContent = text;
        this.#messageEl.className = `message ${type}`;
        clearTimeout(this.#msgTimer);
        this.#msgTimer = setTimeout(() => {
            this.#messageEl.className = 'message hidden';
        }, 3000);
    }

    showError(text) {
        this.#taskList.innerHTML = `<p class="hint" style="color:#c62828">${text}</p>`;
    }

    // ---- private helpers ----

    #toArray(map) {
        return Array.from(map.entries()).map(([id, t]) => CONFIG.FORMAT({ id, ...t }));
    }

    #cardHTML(task) {
        const priorityLabel = CONFIG.TASK_PRIORITY[task.priority];
        const statusLabel   = task.completed ? CONFIG.TASK_STATUS[1] : CONFIG.TASK_STATUS[0];
        return `
        <div class="task-card priority-${task.priority}${task.completed ? ' completed' : ''}">
            <span class="task-id">#${task.id}</span>
            <div class="task-info">
                <div class="task-title">${this.#escape(task.title)}</div>
                <div class="task-meta">
                    <span class="badge badge-priority-${task.priority}">${priorityLabel}</span>
                    <span class="badge badge-status-${task.completed ? 'done' : 'pending'}">${statusLabel}</span>
                </div>
            </div>
        </div>`;
    }

    #escape(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
}
