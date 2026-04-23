import { Database } from './database.js';
import { UI } from './ui.js';

document.addEventListener('DOMContentLoaded', async () => {
    let ui = null;

    const getIdInput = () => {
        const val = parseInt(document.getElementById('find-id').value, 10);
        if (!val || val <= 0) {
            ui?.showMessage('Введите корректный ID', 'error');
            return null;
        }
        return val;
    };


    document.getElementById('add-form').addEventListener('submit', e => {
        e.preventDefault();
        if (!ui) return;
        const title     = document.getElementById('task-title').value.trim();
        const priority  = parseInt(document.getElementById('task-priority').value, 10);
        const completed = document.getElementById('task-completed').checked;
        try {
            ui.addTask(title, completed, priority);
            e.target.reset();
        } catch (er) {
            ui.showMessage(er.message, 'error');
        }
    });

    document.getElementById('btn-show').addEventListener('click', () => ui?.showAll());

    document.getElementById('btn-filter-desc').addEventListener('click', () => ui?.filterByPriority(true));
    document.getElementById('btn-filter-asc').addEventListener('click',  () => ui?.filterByPriority(false));

    document.getElementById('btn-find').addEventListener('click', () => {
        const id = getIdInput();
        if (id) ui?.findTask(id);
    });

    document.getElementById('btn-del').addEventListener('click', () => {
        const id = getIdInput();
        if (!id) return;
        try { ui?.deleteTask(id); }
        catch (er) { ui?.showMessage(er.message, 'error'); }
    });

    document.getElementById('btn-done').addEventListener('click', () => {
        const id = getIdInput();
        if (!id) return;
        try { ui?.doneTask(id); }
        catch (er) { ui?.showMessage(er.message, 'error'); }
    });


    try {
        const db = await Database.create();
        ui = new UI(db);
        ui.showAll();
    } catch (er) {
        document.getElementById('task-list').innerHTML =
            `<p class="hint" style="color:#c62828">Ошибка загрузки: ${er.message}</p>`;
    }
});
