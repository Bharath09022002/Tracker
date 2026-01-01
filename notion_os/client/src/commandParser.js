import api from './services/api';

export const parseAndExecuteCommand = async (commandStr, context = {}) => {
    const today = new Date().toISOString().split('T')[0];
    const [action, ...args] = commandStr.split(':').map(s => s.trim());

    if (!action || args.length === 0) return { error: "Invalid format. Use 'Action: Value | Value'" };

    const parts = args.join(':').split('|').map(p => p.trim());

    switch (action.toLowerCase()) {
        case 'add task': {
            const [name, project, priority, estTime] = parts;
            if (!name || !project || !priority) return { error: "Missing fields" };
            return await api.tasks.create({ date: today, name, project, priority, estTime: parseInt(estTime) || 0 });
        }
        case 'update task': {
            // Format: Update task: Name | Status | ActualTime
            const [name, status, actTime] = parts;
            const tasks = await api.tasks.getAll();
            const target = tasks.data.find(t => t.name === name);
            if (!target) return { error: "Task not found" };
            return await api.tasks.update(target._id, { status, actTime: parseInt(actTime) || target.actTime });
        }
        case 'log habit': {
            const [name, status, notes] = parts;
            return await api.habits.create({ date: today, name, category: 'Personal', status, notes });
        }
        case 'log mood': {
            // Format: Log mood: Score | Stress | Energy | Emotion | Triggers
            const [score, stress, energy, emotion, triggers] = parts;
            return await api.mood.create({
                date: today,
                score: parseInt(score),
                stress: parseInt(stress),
                energy: parseInt(energy),
                emotion,
                triggers
            });
        }
        case 'log study':
        case 'log work':
        case 'log study/work': {
            // Format: Log study: Topic | Duration | Focus | Output
            const [topic, duration, focus, output] = parts;
            return await api.productivity.create({
                date: today,
                area: action.includes('stud') ? 'Study' : 'Work',
                topic,
                duration: parseInt(duration),
                focus: parseInt(focus),
                output
            });
        }
        case 'add note': {
            // Format: Add note: Type | Content | Insight (Low/Medium/High)
            const [type, content, insight] = parts;
            return await api.notes.create({ date: today, type, content, insight });
        }
        case 'show today':
            if (context.setActiveTab) context.setActiveTab('Today');
            return { success: true };
        default:
            return { error: `Unknown command: ${action}` };
    }
};
