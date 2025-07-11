document.addEventListener('DOMContentLoaded', () => {
    // --- Authentication Check ---
    const isLoggedIn = sessionStorage.getItem('loggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html'; // Redirect to login if not logged in
        return; // Stop execution
    }

    const internActivityForm = document.getElementById('internActivityForm');
    const activityTableBody = document.getElementById('activityTableBody');
    const currentMonthSpan = document.getElementById('currentMonth');
    const currentYearSpan = document.getElementById('currentYear');
    const logoutButton = document.getElementById('logoutButton');

    // Header Inputs
    const directorateInput = document.getElementById('directorate');
    const courseNameInput = document.getElementById('courseName');
    const universityInput = document.getElementById('university');
    const departmentInput = document.getElementById('department');
    const weekNoInput = document.getElementById('weekNo');

    // --- Logout Functionality ---
    logoutButton.addEventListener('click', () => {
        sessionStorage.removeItem('loggedIn'); // Clear login status
        localStorage.removeItem('attendanceHeaderData'); // Clear header data on logout
        localStorage.removeItem('internActivities'); // Clear activities on logout
        window.location.href = 'login.html'; // Redirect to login page
    });


    // --- Set current month and year ---
    const now = new Date();
    currentMonthSpan.textContent = now.toLocaleString('default', { month: 'long' });
    currentYearSpan.textContent = now.getFullYear();

    // --- Load/Save Header Data ---
    const headerDataKey = 'attendanceHeaderData';

    const saveHeaderData = () => {
        const headerData = {
            directorate: directorateInput.value,
            courseName: courseNameInput.value,
            university: universityInput.value,
            department: departmentInput.value,
            weekNo: weekNoInput.value
        };
        localStorage.setItem(headerDataKey, JSON.stringify(headerData));
    };

    const loadHeaderData = () => {
        const storedHeaderData = localStorage.getItem(headerDataKey);
        if (storedHeaderData) {
            const headerData = JSON.parse(storedHeaderData);
            directorateInput.value = headerData.directorate || '';
            courseNameInput.value = headerData.courseName || '';
            universityInput.value = headerData.university || '';
            departmentInput.value = headerData.department || '';
            weekNoInput.value = headerData.weekNo || '1';
        }
    };

    // Save header data whenever an input changes
    directorateInput.addEventListener('change', saveHeaderData);
    courseNameInput.addEventListener('change', saveHeaderData);
    universityInput.addEventListener('change', saveHeaderData);
    departmentInput.addEventListener('change', saveHeaderData);
    weekNoInput.addEventListener('change', saveHeaderData);

    // --- Activity Data Management ---
    let activities = JSON.parse(localStorage.getItem('internActivities')) || [];
    let serialNumber = activities.length > 0 ? Math.max(...activities.map(a => a.sno)) + 1 : 1;

    // Function to render activities
    const renderActivities = () => {
        activityTableBody.innerHTML = ''; // Clear existing rows
        activities.forEach((activity, index) => {
            const row = activityTableBody.insertRow();
            row.setAttribute('data-id', activity.id); // Use a unique ID for rows

            row.insertCell().textContent = activity.sno; // S/N is unique and sequential
            row.insertCell().textContent = activity.date;
            row.insertCell().textContent = activity.name;
            row.insertCell().textContent = activity.tel;
            row.insertCell().textContent = activity.activity;
            row.insertCell().textContent = activity.supervisor;
            row.insertCell().textContent = activity.timeIn;
            row.insertCell().textContent = activity.timeOut;
            row.insertCell().textContent = activity.signature;

            const actionsCell = row.insertCell();
            actionsCell.classList.add('action-buttons');
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.classList.add('edit-btn');
            editBtn.addEventListener('click', () => editActivity(activity.id));
            actionsCell.appendChild(editBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.classList.add('delete-btn');
            deleteBtn.addEventListener('click', () => deleteActivity(activity.id));
            actionsCell.appendChild(deleteBtn);
        });
    };

    // Function to generate a unique ID for each activity
    const generateUniqueId = () => {
        return '_' + Math.random().toString(36).substr(2, 9);
    };

    // --- Edit Activity ---
    const editActivity = (id) => {
        const activityToEdit = activities.find(activity => activity.id === id);
        if (!activityToEdit) return;

        // Populate the form with the activity data
        internActivityForm.date.value = activityToEdit.date;
        internActivityForm.name.value = activityToEdit.name;
        internActivityForm.tel.value = activityToEdit.tel;
        internActivityForm.activity.value = activityToEdit.activity;
        internActivityForm.supervisor.value = activityToEdit.supervisor;
        internActivityForm.timeIn.value = activityToEdit.timeIn;
        internActivityForm.timeOut.value = activityToEdit.timeOut;
        internActivityForm.signature.value = activityToEdit.signature;

        // Change the submit button text to indicate "Update"
        const submitButton = internActivityForm.querySelector('button[type="submit"]');
        submitButton.textContent = 'Update Activity';
        submitButton.dataset.editingId = id; // Store the ID of the activity being edited
    };

    // --- Delete Activity ---
    const deleteActivity = (id) => {
        if (confirm('Are you sure you want to delete this activity?')) {
            activities = activities.filter(activity => activity.id !== id);
            localStorage.setItem('internActivities', JSON.stringify(activities));
            renderActivities();
            // Recalculate serial numbers if needed, or just keep them unique.
            // For simplicity here, we'll just remove the entry.
            // If strict re-numbering is required, you'd iterate and re-assign 'sno'.
        }
    };


    // --- Handle form submission ---
    internActivityForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Prevent default form submission

        const submitButton = internActivityForm.querySelector('button[type="submit"]');
        const editingId = submitButton.dataset.editingId;

        const newActivityData = {
            date: internActivityForm.date.value,
            name: internActivityForm.name.value,
            tel: internActivityForm.tel.value,
            activity: internActivityForm.activity.value,
            supervisor: internActivityForm.supervisor.value,
            timeIn: internActivityForm.timeIn.value,
            timeOut: internActivityForm.timeOut.value,
            signature: internActivityForm.signature.value
        };

        if (editingId) {
            // Update existing activity
            activities = activities.map(activity =>
                activity.id === editingId ? { ...activity, ...newActivityData } : activity
            );
            submitButton.textContent = 'Add Activity'; // Reset button text
            delete submitButton.dataset.editingId; // Clear editing ID
        } else {
            // Add new activity
            const newActivity = {
                id: generateUniqueId(), // Assign a unique ID
                sno: serialNumber++, // Sequential serial number
                ...newActivityData
            };
            activities.push(newActivity);
        }

        localStorage.setItem('internActivities', JSON.stringify(activities)); // Save to local storage
        renderActivities(); // Re-render the table

        // Reset form fields
        internActivityForm.reset();
        // Set default date to today for convenience after submission
        internActivityForm.date.valueAsDate = new Date();
    });

    // --- Initial Load ---
    loadHeaderData(); // Load header data on page load
    renderActivities(); // Initial render when the page loads
    // Set default date to today for convenience on page load
    internActivityForm.date.valueAsDate = new Date();
});