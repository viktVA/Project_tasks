const CONFIG = {
    LIMIT_COUNT_TASK: 5,
    MAIN_API: `https://jsonplaceholder.typicode.com/todos?_limit=5`,
    TASK_PRIORITY: ['low', 'medium', 'high'],
    TASK_STATUS: ['pending', 'done'],
    FORMAT(task) {
        if (task?.id) {
            return {
                id:        task['id'],
                title:     task['title'],
                completed: Boolean(task['completed']),
                priority:  task?.['priority'] ?? 0,
            };
        }
        return {
            title:     task['title'],
            completed: Boolean(task['completed']),
            priority:  task?.['priority'] ?? 0,
        };
    },
};

export default CONFIG;
