
const CONFIG = {
    LIMIT_COUNT_TASK: 5,
    MAIN_API: `https://jsonplaceholder.typicode.com/todos?_limit=5`,
    TASK_PRIORITY: ['low','medium','high'],
    TASK_STATUS: ['pending','done'],
    FORMAT(task) {
        if(task?.id) {
            return {
                'id': task['id'],
                'title': task['title'],
                'completed': Boolean(task['completed']),
                'priority': task?.['priority'] ?? 0
            };
        }
        return {
            'title': task['title'],
            'completed': Boolean(task['completed']),
            'priority': task?.['priority'] ?? 0
        };
    }
}


class AppealApi {
    async loadList() {
        try {
            const response = await fetch(CONFIG.MAIN_API);
            if(!response.ok) {
                throw new Error(`Сервер вернут ${response.status}`);
            }
            const listTasks = await response.json();
            if(!Array.isArray(listTasks)) {
                throw new Error(`Ошибка при парсинге`);
            }
            return listTasks;
        } catch (er) {
            throw new Error(`Ошибка загрузки: ${er.message}`);
        }
    }

}

class Database {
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
        return structuredClone(this.#listTasks);
    }

    addTask(title,completed,priority = 0){

        if(typeof priority !== 'number' || priority < 0 || priority > 2) {
            throw new Error(`приоритет задачи неправильного формата`);
        }
        if(typeof completed !== 'boolean') {
            throw new Error(`статус задачи неправильного формата`);
        }
        if (typeof title !== 'string') {
            throw new Error('название задачи неправильного формата');
        }
        this.#lastId++;
        this.#listTasks.set(this.#lastId,CONFIG.FORMAT({title,completed,priority}));
        return this.#lastId;



    }

    removeTask(id) {

        if(typeof id !== 'number' || id <= 0) {
            throw new Error('номер задачи отрицательный либо неправильного формата');
        }

        if(this.findTask(id) !== undefined) {
            throw new Error('задача с таким id не существует');
        }

        if(id === this.#lastId) {
            this.#listTasks.delete(id);
            const lastId = this.#findLastId();
            this.#lastId = lastId !== undefined ? lastId : 0;

        } else {
            this.#listTasks.delete(id);
        }




    }


    updateState(id) {

        if(!this.findTask(id)) {
            throw new Error('задача с таким id не существует');
        }

        const task = this.#listTasks.get(id);
        const title = task.title;
        const priority = task.priority;

        if(task.completed === true) {
            return false;
        }

        this.#listTasks.set(id,CONFIG.FORMAT({title, completed: true, priority}));
        return true;


    }

    findTask(id){

        return this.#listTasks.get(id);
    }

    #findLastId() {
        const arrayKeys = Array.from(this.#listTasks.keys());
        return arrayKeys.length>0 ? arrayKeys[arrayKeys.length - 1] : undefined;
    }

    #initMap(array) {
        for (const task of array) {
            this.#listTasks.set(+task.id,CONFIG.FORMAT(task));
            if(this.#lastId === undefined || this.#lastId < +task.id) {
                this.#lastId = +task.id;
            }
        }


    }



}



class FilterList {

    priorityTask(list,flag = true) {

        if(!list instanceof Array) {
            throw  new Error('список задач не массив');
        }
        if(typeof flag !== 'boolean') {
            throw  new Error('параметр flag не boolean');
        }
        let result;
        if (flag) {
            result = list.sort((a,b) => (b.priority - a.priority) || (b.id - a.id));
        } else {
            result = list.sort((a,b) => (a.priority - b.priority) || (b.id - a.id));
        }
        return result;




    }

}

class Display {

    constructor() {
        console.log('📑 Менеджер задач');
        this.commands();

    }

    showList(list) {
        console.log('📌 Список задач:');
        console.log('======================')
        for (const task of list) {
            let emo = task.priority === 0 ? '💚' : task.priority === 1 ? '💛' : '❤️';
            console.log(`${emo} ${task.id} | ${task.title} | ${CONFIG.TASK_PRIORITY[task.priority]} -- ${task.completed ? CONFIG.TASK_STATUS[1] : CONFIG.TASK_STATUS[0]}`);
            console.log('---------');
        }
        console.log('\n======================');
    }

    find(task,id) {
        if(task !== undefined) {
            console.log('⚙️ Найдена задача:');
            console.log('======================');
            let emo = task.priority === 0 ? '💚' : task.priority === 1 ? '💛' : '❤️';
            console.log(`${emo} ${id} | ${task.title} | ${CONFIG.TASK_PRIORITY[task.priority]} -- ${task.completed ? CONFIG.TASK_STATUS[1] : CONFIG.TASK_STATUS[0]}`);
            console.log('======================');
        }else {
            console.log(`⚠️ Задача с номером ${id} - не найдена`);
        }

    }

    commands() {
        console.log(`Доступные команды:
                    /show -- список задач 👀
                    /add -- добавить задачу ⬆️
                    /del -- удалит задачу ❌
                    /find -- найти определенную задачу 🔍
                    /filter -- отсортировать по приоритету 🧩
                    /done
        `);
    }
}


class MonitorList {
    #bd;
    #display;
    #filterList;
    #filter;
    #filterFlag = false;

    constructor() {
        this.#display = new Display();
        this.#filter = new FilterList();

    }

    static async create() {
        const monitor = new MonitorList();
        monitor.#bd = await  Database.create();
        monitor.#bd.showList();
        return monitor;
    }

    show() {
        try{
            let result = [];
            if(this.#filterFlag) {
                result = structuredClone(this.#filterList);
                this.#filterFlag = false;
            } else {
                result = this.#changeListToArray(this.#bd.showList());
            }

            this.#display.showList(result);

        } catch (er) {
            console.log(`Ошибка при вызове команды /show: ${er.message}`);
        }

    }

    add(title,completed, priority = 0) {
        try{

            this.#bd.addTask(title,completed,priority);
            console.log('Задача успешно добавлена!');

        }catch(er) {
            console.log(`Ошибка при вызове команды /add: ${er.message}`);
        }
    }

    del(id) {
        try{

            this.#bd.removeTask(id);
            console.log(`Задача ${id} успешно удалена`);
        }catch (er) {
            console.log(`Ошибка при вызове команды /del: ${er.message}`);
        }
    }

    find(id) {

        try{
            const task = this.#bd.findTask(id);

            this.#display.find(task,id);

        } catch (er) {
            console.log(`Ошибка при вызове команды /find: ${er.message}`);
        }

    }

    filter(flag) {
        try{
            const list = this.#changeListToArray(this.#bd.showList());
            this.#filterList = this.#filter.priorityTask(list,flag);
            console.log('Данные успешно отфильтрованы!');
            this.#filterFlag = true;
            this.show();
        } catch(er) {
            console.log(`Ошибка при вызове команды /filter: ${er.message}`);
        }


    }

    done(id) {
        try{

            if(!this.#bd.updateState(id)) {
                console.log(`у задачи уже статус ${CONFIG.TASK_STATUS[1]}`);

            } else {
                this.find(id);
            }

        } catch (er) {
            console.log(`Ошибка при вызове команды /done: ${er.message}`);
        }
    }
    #changeListToArray(map) {
        const mapEntries = Array.from(map.entries());
        const array = []
        for(const [id, {title,completed,priority}] of mapEntries) {
            array.push(CONFIG.FORMAT({id,title,completed,priority}));
        }
        return array;
    }

}



const main = await MonitorList.create();
main.show();
main.add('Маленькие сиськи', false,1);
main.show();
main.filter(true);
main.add('Big ass', true, 5);
main.show();
main.del(4);
main.show();
main.find(2);
main.done(1);
main.show();