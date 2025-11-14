document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const dueDateInput = document.getElementById('dueDateInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const noTaskMessage = document.getElementById('noTaskMessage');
    const deleteAllBtn = document.getElementById('deleteAllBtn');
    const filterBtn = document.getElementById('filterBtn');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all'; // 'all', 'pending', 'completed'

    // Fungsi untuk menampilkan/menyembunyikan pesan 'No task found'
    function toggleNoTaskMessage() {
        if (tasks.length === 0) {
            noTaskMessage.style.display = 'block';
        } else {
            noTaskMessage.style.display = 'none';
        }
    }

    // Fungsi untuk menyimpan tugas ke Local Storage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        toggleNoTaskMessage();
    }

    // Fungsi untuk merender daftar tugas
    function renderTasks() {
        taskList.innerHTML = ''; // Kosongkan daftar yang ada
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'all') return true;
            return currentFilter === 'completed' ? task.completed : !task.completed;
        });

        if (filteredTasks.length === 0 && currentFilter !== 'all') {
            // Tampilkan pesan jika tidak ada tugas yang cocok dengan filter
            noTaskMessage.textContent = `No ${currentFilter} tasks found.`;
            noTaskMessage.style.display = 'block';
            return;
        } else if (tasks.length === 0) {
            // Tampilkan pesan default jika tidak ada tugas sama sekali
            noTaskMessage.textContent = 'No task found';
            noTaskMessage.style.display = 'block';
            return;
        } else {
             noTaskMessage.style.display = 'none';
        }


        filteredTasks.forEach((task, index) => {
            const listItem = document.createElement('li');
            listItem.classList.add('task-item');
            if (task.completed) {
                listItem.classList.add('completed');
            }

            listItem.innerHTML = `
                <span class="task-text">${task.text}</span>
                <span class="task-due-date">${task.dueDate || 'No Date'}</span>
                <span class="task-status ${task.completed ? 'completed' : 'pending'}">
                    ${task.completed ? 'Completed' : 'Pending'}
                </span>
                <div class="task-actions">
                    <button class="action-btn complete-btn" data-index="${index}" title="Mark as Complete">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="action-btn delete-btn" data-index="${index}" title="Delete Task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(listItem);
        });

        toggleNoTaskMessage(); // Perbarui status pesan setelah rendering
    }

    // Fungsi untuk menambahkan tugas baru
    function addTask() {
        const text = taskInput.value.trim();
        const dueDate = dueDateInput.value;

        if (text === '') {
            alert('Tugas tidak boleh kosong!');
            return;
        }

        const newTask = {
            id: Date.now(), // ID unik untuk setiap tugas
            text: text,
            dueDate: dueDate,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        taskInput.value = '';
        dueDateInput.value = ''; // Bersihkan input tanggal
    }

    // Fungsi untuk menandai tugas sebagai selesai/belum selesai
    function toggleComplete(id) {
        tasks = tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    }

    // Fungsi untuk menghapus tugas
    function deleteTask(id) {
        if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }
    }

    // Fungsi untuk menghapus semua tugas
    function deleteAllTasks() {
        if (tasks.length === 0) {
            alert('Tidak ada tugas untuk dihapus!');
            return;
        }
        if (confirm('Apakah Anda yakin ingin menghapus SEMUA tugas?')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    }

    // Fungsi untuk memfilter tugas
    function toggleFilter() {
        if (currentFilter === 'all') {
            currentFilter = 'pending';
            filterBtn.textContent = 'PENDING';
        } else if (currentFilter === 'pending') {
            currentFilter = 'completed';
            filterBtn.textContent = 'COMPLETED';
        } else {
            currentFilter = 'all';
            filterBtn.textContent = 'FILTER';
        }
        renderTasks();
    }

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    dueDateInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });


    taskList.addEventListener('click', (e) => {
        const target = e.target;
        const listItem = target.closest('.task-item'); // Mendapatkan li terdekat
        if (!listItem) return; // Jika bukan bagian dari item tugas

        // Dapatkan ID tugas yang sesuai
        const taskTextElement = listItem.querySelector('.task-text');
        const task = tasks.find(t => t.text === taskTextElement.textContent && t.dueDate === listItem.querySelector('.task-due-date').textContent);
        const taskId = task ? task.id : null;

        if (target.closest('.complete-btn')) {
            if (taskId) toggleComplete(taskId);
        } else if (target.closest('.delete-btn')) {
            if (taskId) deleteTask(taskId);
        } else if (target.classList.contains('task-text')) {
            // Jika mengklik teks tugas, tandai sebagai selesai (sesuai contoh sebelumnya)
             if (taskId) toggleComplete(taskId);
        }
    });


    deleteAllBtn.addEventListener('click', deleteAllTasks);
    filterBtn.addEventListener('click', toggleFilter);

    // Render tugas saat aplikasi pertama kali dimuat
    renderTasks();
});