const fs = require('fs');
const path = require('path');

// Constants
const TASKS_FILE_PATH = path.join(__dirname, 'tasks.json');

const COMMANDS = {
  ADD: 'add',
  REMOVE: 'remove',
  LIST: 'list',
};

/**
 * Reads tasks from the JSON file
 * @returns {Array} Array of task objects
 */
const getTasks = () => {
  try {
    if (!fs.existsSync(TASKS_FILE_PATH)) return [];

    const fileContent = fs.readFileSync(TASKS_FILE_PATH, 'utf-8');
    const parsedTasks = JSON.parse(fileContent);

    // Validate that the parsed content is an array
    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch (error) {
    console.error('Error reading tasks file:', error.message);
    return [];
  }
};

/**
 * Saves tasks to the JSON file
 * @param {Array} tasks - Array of task objects to save
 */
const saveTasks = (tasks) => {
  try {
    fs.writeFileSync(TASKS_FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving tasks:', error.message);
    throw new Error('Failed to save tasks');
  }
};

/**
 * Adds a new task to the task list
 * @param {string} taskDescription - Description of the task to add
 */
const add = (description) => {
  if (!description || description.trim() === '') {
    console.log('Error: Task description cannot be empty.');
    return;
  }

  try {
    const currentTasks = getTasks();
    const task = {
      id: Date.now(),
      description: description.trim(),
      createdAt: new Date().toISOString(),
    };

    currentTasks.push(task);
    saveTasks(currentTasks);
    console.log(`Task added successfully: "${description}"`);
  } catch (error) {
    console.error('Failed to add task:', error.message);
  }
};

/**
 * Removes a task by its position (1-indexed)
 * @param {number} taskPosition - Position of the task to remove (1-indexed)
 */
const remove = (pos) => {
  if (!Number.isInteger(pos) || pos < 1) {
    console.log('Error: Task position must be a positive number.');
    return;
  }

  try {
    const position = pos - 1;
    const currentTasks = getTasks();

    if (position >= currentTasks.length) {
      console.log(`Error: Task ${pos} does not exist.`);
      return;
    }

    const removedTask = currentTasks[position];
    const updatedTasks = currentTasks.filter((_, index) => index !== position);
    saveTasks(updatedTasks);
    console.log(`Task removed successfully: "${removedTask.description}"`);
  } catch (error) {
    console.error('Failed to remove task:', error.message);
  }
};

/**
 * Lists all tasks with their positions
 */
const list = () => {
  try {
    const currentTasks = getTasks();

    if (currentTasks.length === 0) {
      console.log('No tasks found.');
      return;
    }
    console.log('\nYour Tasks:');
    console.log('----------');
    currentTasks.forEach((task, index) => {
      console.log(`${index + 1}. ${task.description}`);
    });
    console.log(`\nTotal: ${currentTasks.length} task(s)`);
  } catch (error) {
    console.error('Failed to list tasks:', error.message);
  }
};

/**
 * Displays usage instructions
 */
const showUsage = () => {
  console.log('\nTask Manager Usage:');
  console.log('------------------');
  console.log('node script.js add "Task description"    - Add a new task');
  console.log(
    'node script.js remove <position>         - Remove task at position'
  );
  console.log('node script.js list                      - List all tasks');
  console.log('\nExample:');
  console.log('node script.js add "Buy groceries"');
  console.log('node script.js remove 1');
};

/**
 * Main function to handle command line arguments and execute commands
 */
const main = () => {
  const [, , command, argument] = process.argv;

  if (!command) {
    showUsage();
    return;
  }

  switch (command.toLowerCase()) {
    case COMMANDS.ADD:
      add(argument);
      break;

    case COMMANDS.REMOVE:
      const position = parseInt(argument, 10);
      remove(position);
      break;

    case COMMANDS.LIST:
      list();
      break;

    default:
      console.log(`Error: Unknown command "${command}"`);
      showUsage();
  }
};

// Execute main function
main();
