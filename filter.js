export class FilterList {
    priorityTask(list, descending = true) {
        if (typeof descending !== 'boolean') throw new Error('параметр flag не boolean');
        if (descending) {
            return list.sort((a, b) => (b.priority - a.priority) || (b.id - a.id));
        }
        return list.sort((a, b) => (a.priority - b.priority) || (b.id - a.id));
    }
}
