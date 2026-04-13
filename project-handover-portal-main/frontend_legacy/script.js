// Mapping of Products to Sub Products
const subProductMap = {
    "AVX": ["AVX 1000", "AVX 3000", "AVX 5000", "AVX 7000", "AVX 9000"],
    "APV": ["APV 1200", "APV 2600", "APV 3600", "APV 5600", "APV 7600"],
    "AG": ["AG 1000", "AG 2000", "AG 3000", "AG 4000"],
    "ASF": ["ASF 1000", "ASF 2000"],
    "AMP": ["AMP 10", "AMP 20", "AMP 30"],
    "Structure": ["Structure Basic", "Structure Pro", "Structure Enterprise"],
    "ZTAG": ["ZTAG 100", "ZTAG 200", "ZTAG 500"]
};

document.addEventListener('DOMContentLoaded', async () => {

    // --- Persistence & Data Management ---
    const API_BASE_URL = "http://127.0.0.1:8000";

    async function apiRequest(endpoint, method="GET", body=null) {
        const token = localStorage.getItem("token");

        const res = await fetch(API_BASE_URL + endpoint, {
            method,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: body ? JSON.stringify(body) : null
        });

        if (!res.ok) throw new Error("API Error");

        return res.json();
    }

    async function fetchUserProjects() {
        const token = localStorage.getItem("token");
        if (!token) return [];

        try {
            const data = await apiRequest("/handover", "GET");
            if (data && data.success) {
                // Sort descending by date
                return data.data.sort((a,b) => new Date(b.submittedAt) - new Date(a.submittedAt));
            }
            return [];
        } catch (error) {
            console.error("Fetch projects error:", error);
            return [];
        }
    }

    async function saveHandoverToStorage(data) {
        try {
            const responseData = await apiRequest("/handover", "POST", data);
            if (!responseData.success) {
                throw new Error(responseData.message || "Server error");
            }
            
            await updateDashboardStats();
            await renderHandoverTable();
            
        } catch (error) {
            console.error("Save project error:", error);
            alert("Error saving handover: " + error.message);
            throw error; // Let the caller know it failed
        }
    }

    // --- Dashboard Stats Logic ---
    async function updateDashboardStats() {
        try {
            const data = await apiRequest("/reports/ytd", "GET");
            if (data && data.success) {
                const totalCount = data.data.total_handovers || 0;
                
                // Update stats on dashboard (if elements exist)
                const totalEl = document.querySelector('.stat-card h3');
                if (totalEl) totalEl.textContent = totalCount;
                // Draw charts based on report payload
                if (window.Chart) {
                    const byProduct = data.data.by_product || {};
                    const byRegion = data.data.by_region || {};
                    
                    const prodCtx = document.getElementById('productChart');
                    if(prodCtx && !prodCtx.chartInstance) {
                        prodCtx.chartInstance = new Chart(prodCtx, {
                            type: 'bar',
                            data: {
                                labels: Object.keys(byProduct),
                                datasets: [{
                                    label: 'Handovers Generated',
                                    data: Object.values(byProduct),
                                    backgroundColor: '#3b82f6',
                                    borderRadius: 4
                                }]
                            },
                            options: { maintainAspectRatio: false }
                        });
                    } else if (prodCtx && prodCtx.chartInstance) {
                        prodCtx.chartInstance.data.labels = Object.keys(byProduct);
                        prodCtx.chartInstance.data.datasets[0].data = Object.values(byProduct);
                        prodCtx.chartInstance.update();
                    }

                    const regCtx = document.getElementById('regionChart');
                    if(regCtx && !regCtx.chartInstance) {
                        regCtx.chartInstance = new Chart(regCtx, {
                            type: 'doughnut',
                            data: {
                                labels: Object.keys(byRegion),
                                datasets: [{
                                    data: Object.values(byRegion),
                                    backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b']
                                }]
                            },
                            options: { maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
                        });
                    } else if (regCtx && regCtx.chartInstance) {
                        regCtx.chartInstance.data.labels = Object.keys(byRegion);
                        regCtx.chartInstance.data.datasets[0].data = Object.values(byRegion);
                        regCtx.chartInstance.update();
                    }
                }
            }
        } catch (e) {
            console.error("Missing reports API integration data", e);
        }

        const handovers = await fetchUserProjects();
        // Update Recent Activity
        const activityFeed = document.querySelector('.space-y-6.pr-2');
        if (activityFeed && handovers.length > 0) {
            activityFeed.innerHTML = '';
            handovers.slice(0, 5).forEach((ho, index) => {
                const item = document.createElement('div');
                item.className = 'relative pl-6 border-l-2 border-brand-200';
                item.innerHTML = `
                    <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-brand-500 border-4 border-white"></div>
                    <p class="text-sm font-semibold text-gray-800">Handover Submitted</p>
                    <p class="text-xs text-gray-500 mt-1">${ho.customerInfo.customerName} - ${ho.productDetails.product} ${ho.productDetails.subProduct}</p>
                    <p class="text-xs text-brand-600 font-medium mt-1">${new Date(ho.submittedAt).toLocaleDateString()}</p>
                `;
                activityFeed.appendChild(item);
            });
        }
    }

    // --- Table Rendering & Filtering ---
    const tableBody = document.getElementById('handover-table-body');
    const tableSearch = document.getElementById('table-search');
    const filterRegion = document.getElementById('filter-region');
    const emptyState = document.getElementById('table-empty-state');
    
    // Pagination & Export State
    let currentPage = 1;
    const rowsPerPage = 10;
    let currentFilteredData = [];

    async function renderHandoverTable() {
        const handovers = await fetchUserProjects();
        const searchTerm = tableSearch ? tableSearch.value.toLowerCase() : '';
        const regionFilter = filterRegion ? filterRegion.value : '';

        const filtered = handovers.filter(ho => {
            const matchesSearch =
                ho.customerInfo.customerName.toLowerCase().includes(searchTerm) ||
                ho.teamInfo.psEngineer.toLowerCase().includes(searchTerm) ||
                ho.productDetails.product.toLowerCase().includes(searchTerm);

            const matchesRegion = !regionFilter || ho.customerInfo.region === regionFilter;

            return matchesSearch && matchesRegion;
        });

        currentFilteredData = filtered; // Save for export

        if (!tableBody) return;

        tableBody.innerHTML = '';

        if (filtered.length === 0) {
            emptyState.classList.remove('hidden');
            const pgInfo = document.getElementById('pagination-info');
            if(pgInfo) pgInfo.textContent = "Showing 0 to 0 of 0 entries";
            return;
        }

        emptyState.classList.add('hidden');

        // Pagination calculations
        const totalPages = Math.ceil(filtered.length / rowsPerPage);
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        const pageData = filtered.slice(startIndex, endIndex);

        // Update Pagination UX
        const pgInfo = document.getElementById('pagination-info');
        if (pgInfo) {
            pgInfo.textContent = `Showing ${startIndex + 1} to ${Math.min(endIndex, filtered.length)} of ${filtered.length} entries`;
        }
        
        const prevBtn = document.getElementById('prev-page-btn');
        const nextBtn = document.getElementById('next-page-btn');
        if (prevBtn) prevBtn.disabled = currentPage === 1;
        if (nextBtn) nextBtn.disabled = currentPage === totalPages;

        pageData.forEach(ho => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50 transition-colors cursor-pointer'; // Add cursor pointer for whole row
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">${ho.customerInfo.customerName}</div>
                    <div class="text-xs text-gray-500">${ho.customerInfo.region}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${ho.productDetails.product}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${ho.teamInfo.psEngineer}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${new Date(ho.submittedAt).toLocaleDateString()}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Submitted
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium px-6">
                    <button class="view-btn text-brand-600 hover:text-brand-900 font-bold mr-2" data-id="${ho.id}">View</button>
                    ${localStorage.getItem("role") === "admin" || localStorage.getItem("role") === "superadmin" ? `<button class="delete-btn text-red-500 hover:text-red-700 font-bold" data-delete-id="${ho.id}">Delete</button>` : ''}
                </td>
            `;

            // Click on row or button opens modal
            row.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-btn')) {
                    const idToDel = e.target.getAttribute('data-delete-id');
                    if(confirm("Delete this handover entirely?")){
                        apiRequest("/handover/" + idToDel, "DELETE").then(() => renderHandoverTable());
                    }
                } else {
                    openModal(ho.id)
                }
            });
            tableBody.appendChild(row);
        });
    }

    if (tableSearch) tableSearch.addEventListener('input', () => { currentPage = 1; renderHandoverTable(); });
    if (filterRegion) filterRegion.addEventListener('change', () => { currentPage = 1; renderHandoverTable(); });

    // Pagination Listeners
    const prevBtn = document.getElementById('prev-page-btn');
    const nextBtn = document.getElementById('next-page-btn');
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) { currentPage--; renderHandoverTable(); }
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentPage++; renderHandoverTable();
        });
    }

    // Export to Excel Listener
    const exportBtn = document.getElementById('export-excel-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            if(!currentFilteredData || currentFilteredData.length === 0) {
                alert("No data to export!");
                return;
            }
            
            // Map the internal data to neat columns for business
            const exportReady = currentFilteredData.map(ho => ({
                "ID": ho.id,
                "Customer Name": ho.customerInfo.customerName,
                "Region": ho.customerInfo.region,
                "Contact Name": ho.customerInfo.contactName,
                "Product": ho.productDetails.product,
                "Sub Product": ho.productDetails.subProduct,
                "PS Engineer": ho.teamInfo.psEngineer,
                "Support Ticket": ho.teamInfo.supportTicket,
                "Status": "Submitted",
                "Submitted At": new Date(ho.submittedAt).toLocaleString()
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportReady);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Handovers");

            // Generate file and trigger download
            XLSX.writeFile(workbook, "Handover_Report.xlsx");
        });
    }

    // Initial Load
    await updateDashboardStats();
    await renderHandoverTable();


    // --- User Profile & Logout Logic ---
    const displayUsername = document.getElementById('display-username');
    const displayRole = document.getElementById('display-role');
    const userInitials = document.getElementById('user-initials');
    const logoutBtn = document.getElementById('sidebar-logout');

    function updateProfileUI() {
        const username = localStorage.getItem('username') || 'Guest User';
        const role = localStorage.getItem('role');
        if (role !== "superadmin") {
            const menu = document.getElementById("createAdminMenu");
            if (menu) {
                menu.style.display = "none";
            }
        }

        if (displayUsername) displayUsername.textContent = username;
        if (displayRole) displayRole.textContent = role === 'superadmin' ? 'Super Administrator' : 'Administrator';

        if (userInitials) {
            const initials = username.split(' ').map(n => n[0]).join('').toUpperCase();
            userInitials.textContent = initials.substring(0, 2);
        }
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to sign out?')) {
                localStorage.removeItem('isLoggedIn');
                localStorage.removeItem('role');
                localStorage.removeItem('username');
                window.location.href = 'login.html';
            }
        });
    }

    updateProfileUI();

    // --- Mobile Sidebar Logic ---
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    function toggleSidebar() {
        if (sidebar && sidebarOverlay) {
            sidebar.classList.toggle('-translate-x-full');
            sidebarOverlay.classList.toggle('hidden');
        }
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleSidebar);
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', toggleSidebar);
    }

    // --- Modal Logic ---
    const detailsModal = document.getElementById('details-modal');
    const modalOverlay = document.getElementById('modal-overlay');
    const closeModalBtn = document.getElementById('close-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalContent = document.getElementById('modal-content');

    async function openModal(handoverId) {
        const handovers = await fetchUserProjects();
        const ho = handovers.find(h => h.id === handoverId);

        if (!ho) return;

        modalContent.innerHTML = `
            <div class="space-y-6">
                <div class="flex justify-between items-start border-b pb-4">
                    <div>
                        <h4 class="text-xs font-bold text-gray-400 uppercase tracking-wider">Customer Info</h4>
                        <p class="text-xl font-bold text-gray-800">${ho.customerInfo.customerName}</p>
                        <p class="text-sm text-gray-500">${ho.customerInfo.region}</p>
                    </div>
                    <div class="text-right">
                        <span class="px-3 py-1 bg-brand-100 text-brand-700 text-xs font-bold rounded-full">${ho.id}</span>
                        <p class="text-xs text-gray-400 mt-2">Submitted: ${new Date(ho.submittedAt).toLocaleDateString()}</p>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-6">
                    <div>
                        <h5 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Team Details</h5>
                        <div class="space-y-1">
                            <p class="text-sm text-gray-600"><span class="font-semibold text-gray-800">PS Engineer:</span> ${ho.teamInfo.psEngineer}</p>
                            <p class="text-sm text-gray-600"><span class="font-semibold text-gray-800">Reviewer:</span> ${ho.teamInfo.psReviewer}</p>
                            <p class="text-sm text-gray-600"><span class="font-semibold text-gray-800">Support Ticket:</span> ${ho.teamInfo.supportTicket}</p>
                        </div>
                    </div>
                    <div>
                        <h5 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Product Details</h5>
                        <div class="space-y-1">
                            <p class="text-sm text-gray-600"><span class="font-semibold text-gray-800">Product:</span> ${ho.productDetails.product}</p>
                            <p class="text-sm text-gray-600"><span class="font-semibold text-gray-800">Sub Product:</span> ${ho.productDetails.subProduct}</p>
                            <p class="text-sm text-gray-600"><span class="font-semibold text-gray-800">Platform:</span> ${ho.productDetails.platform}</p>
                        </div>
                    </div>
                </div>

                <div>
                    <h5 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Remarks</h5>
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-100 italic text-gray-700 text-sm">
                        "${ho.remarks || 'No remarks provided.'}"
                    </div>
                </div>

                <div>
                    <h5 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Documents Attached</h5>
                    <div class="grid grid-cols-3 gap-3">
                        <div class="p-3 bg-brand-50 rounded-lg text-center border border-brand-100">
                            <i class="fa-solid fa-file-pdf text-brand-600 mb-1"></i>
                            <p class="text-xs font-bold text-gray-800">${ho.documents.hoReportCount}</p>
                            <p class="text-[10px] text-gray-500 uppercase">Reports</p>
                        </div>
                        <div class="p-3 bg-brand-50 rounded-lg text-center border border-brand-100">
                            <i class="fa-solid fa-signature text-brand-600 mb-1"></i>
                            <p class="text-xs font-bold text-gray-800">${ho.documents.signoffDocCount}</p>
                            <p class="text-[10px] text-gray-500 uppercase">Signoffs</p>
                        </div>
                        <div class="p-3 bg-brand-50 rounded-lg text-center border border-brand-100">
                            <i class="fa-solid fa-box-archive text-brand-600 mb-1"></i>
                            <p class="text-xs font-bold text-gray-800">${ho.documents.logFilesCount}</p>
                            <p class="text-[10px] text-gray-500 uppercase">Logs</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        detailsModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent scroll
    }

    function closeModal() {
        detailsModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);

    // --- Navigation / View Switching Logic ---
    const navLinks = document.querySelectorAll('.nav-link');
    const viewSections = document.querySelectorAll('.view-section');
    const headerTitle = document.getElementById('header-title');
    const statCards = document.querySelectorAll('.stat-card');
    const backBtn = document.getElementById('back-to-dashboard-btn');

    // Function to switch view
    function switchView(targetId, newTitle) {
        // Hide all views
        viewSections.forEach(section => {
            section.classList.add('hidden');
        });

        // Show target view
        const targetView = document.getElementById(targetId);
        if (targetView) {
            targetView.classList.remove('hidden');
        }

        // Update Header Title
        if (newTitle) {
            headerTitle.textContent = newTitle;
        }

        // Update active state in sidebar
        navLinks.forEach(link => {
            if (link.dataset.target === targetId) {
                link.classList.remove('text-gray-400', 'hover:bg-gray-800', 'hover:text-white');
                link.classList.add('bg-brand-600', 'text-white');
                // Ensure icon styles update
                const icon = link.querySelector('i');
                if (icon) {
                    icon.classList.remove('group-hover:text-brand-400');
                }
            } else if (link.dataset.target) {
                link.classList.remove('bg-brand-600', 'text-white');
                link.classList.add('text-gray-400', 'hover:bg-gray-800', 'hover:text-white');
                const icon = link.querySelector('i');
                if (icon) {
                    icon.classList.add('group-hover:text-brand-400');
                }
            }
        });

        // Refresh table if switching to list view
        if (targetId === 'handover-list-view') {
            renderHandoverTable();
        }
    }

    // Sidebar navigation clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.dataset.target;
            const newTitle = link.querySelector('span').textContent;

            if (targetId) {
                switchView(targetId, newTitle === 'New Handover' ? 'Add Handover' : newTitle);
                // Close sidebar automatically on mobile
                if (sidebar && !sidebar.classList.contains('-translate-x-full')) {
                    toggleSidebar();
                }
            }
        });
    });

    // Handle Stat Cards clicking to route to Handovers view
    statCards.forEach(card => {
        card.addEventListener('click', () => {
            switchView('handover-list-view', 'Handover Records');
        });
    });

    // Handle Back Button in Handover view
    if (backBtn) {
        backBtn.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('dashboard-view', 'Dashboard');
        });
    }


    // --- Dynamic Sub Product Dropdown Logic ---
    const productSelect = document.getElementById('product');
    const subProductSelect = document.getElementById('subProduct');

    productSelect.addEventListener('change', function () {
        const selectedProduct = this.value;
        const subProducts = subProductMap[selectedProduct] || [];

        // Clear existing options
        subProductSelect.innerHTML = '';

        if (subProducts.length > 0) {
            // Add default opt
            const defaultOpt = document.createElement('option');
            defaultOpt.value = '';
            defaultOpt.disabled = true;
            defaultOpt.selected = true;
            defaultOpt.textContent = 'Select Sub Product';
            subProductSelect.appendChild(defaultOpt);

            // Add new options
            subProducts.forEach(sp => {
                const opt = document.createElement('option');
                opt.value = sp;
                opt.textContent = sp;
                subProductSelect.appendChild(opt);
            });

            // Enable selector
            subProductSelect.disabled = false;
        } else {
            // Restore default blocked state
            const defaultOpt = document.createElement('option');
            defaultOpt.value = '';
            defaultOpt.disabled = true;
            defaultOpt.selected = true;
            defaultOpt.textContent = 'Select Product First';
            subProductSelect.appendChild(defaultOpt);

            subProductSelect.disabled = true;
        }
    });


    // --- Form Validation and Submission Logic ---
    const form = document.getElementById('handover-form');
    const resetBtn = document.getElementById('reset-btn');

    // Function to check validity and show/hide error messages
    function validateInput(input) {
        const errorMsg = input.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('error-msg')) {
            if (!input.checkValidity()) {
                input.classList.add('border-red-500', 'focus:ring-red-500', 'focus:border-red-500');
                input.classList.remove('border-gray-300', 'focus:ring-brand-500', 'focus:border-brand-500');
                errorMsg.classList.remove('hidden');
                return false;
            } else {
                input.classList.remove('border-red-500', 'focus:ring-red-500', 'focus:border-red-500');
                input.classList.add('border-gray-300', 'focus:ring-brand-500', 'focus:border-brand-500');
                errorMsg.classList.add('hidden');
                return true;
            }
        }
        return input.checkValidity();
    }

    if (form) {
        // Add immediate validation on blur/change
        form.querySelectorAll('input[required], select[required]').forEach(input => {
            input.addEventListener('blur', () => validateInput(input));
            input.addEventListener('change', () => validateInput(input));
        });

        // Form Submission
        form.addEventListener('submit', async function (e) {
            e.preventDefault(); // Prevent default reload

            let isValid = true;

            // Force check all required inputs to trigger UI errors if empty
            form.querySelectorAll('input[required], select[required]').forEach(input => {
                if (!validateInput(input)) {
                    isValid = false;
                }
            });

            if (!isValid) {
                // Scroll to the first invalid element
                const firstInvalid = form.querySelector('.border-red-500');
                if (firstInvalid) {
                    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }

            // Gather all form data
            const formData = {
                id: 'HO-' + Math.floor(Math.random() * 9000 + 1000),
                customerInfo: {
                    customerName: document.getElementById('customerName').value,
                    contactName: document.getElementById('contactName').value,
                    contactNumber: document.getElementById('contactNumber').value,
                    email: document.getElementById('email').value,
                    region: document.getElementById('region').value
                },
                teamInfo: {
                    psEngineer: document.getElementById('psEngineer').value,
                    salesPerson: document.getElementById('salesPerson').value,
                    psReviewer: document.getElementById('psReviewer').value,
                    supportTicket: document.getElementById('supportTicket').value,
                    supportReviewer: document.getElementById('supportReviewer').value
                },
                productDetails: {
                    product: document.getElementById('product').value,
                    subProduct: document.getElementById('subProduct').value,
                    platform: document.getElementById('platform').value,
                    solution: document.getElementById('solution').value
                },
                remarks: document.getElementById('remarks').value,
                // File metadata (can only gather names/counts easily via JS without FileReader processing)
                documents: {
                    hoReportCount: document.getElementById('hoReport').files.length,
                    signoffDocCount: document.getElementById('signoffDoc').files.length,
                    logFilesCount: document.getElementById('logFiles').files.length
                },
                submittedAt: new Date().toISOString()
            };

            // Save to API
            await saveHandoverToStorage(formData);

            // Alert success
            alert('Handover submitted successfully!');

            // Reset form
            form.reset();

            // Clear dynamically populated dropdown
            subProductSelect.innerHTML = '<option value="" disabled selected>Select Product First</option>';
            subProductSelect.disabled = true;

            // Remove any residual green/red validation borders
            form.querySelectorAll('input, select').forEach(input => {
                input.classList.remove('border-red-500', 'focus:ring-red-500', 'focus:border-red-500');
                input.classList.add('border-gray-300', 'focus:ring-brand-500', 'focus:border-brand-500');
                const errorMsg = input.nextElementSibling;
                if (errorMsg && errorMsg.classList.contains('error-msg')) {
                    errorMsg.classList.add('hidden');
                }
            });

            // Return to list view to see the new record
            switchView('handover-list-view', 'Handover Records');
        });
    }

    // Reset button logic
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all entered data?')) {
                form.reset();
                subProductSelect.innerHTML = '<option value="" disabled selected>Select Product First</option>';
                subProductSelect.disabled = true;

                // Clear validation borders
                form.querySelectorAll('input, select').forEach(input => {
                    input.classList.remove('border-red-500', 'focus:ring-red-500', 'focus:border-red-500');
                    input.classList.add('border-gray-300', 'focus:ring-brand-500', 'focus:border-brand-500');
                    const errorMsg = input.nextElementSibling;
                    if (errorMsg && errorMsg.classList.contains('error-msg')) {
                        errorMsg.classList.add('hidden');
                    }
                });
            }
        });
    }

});
