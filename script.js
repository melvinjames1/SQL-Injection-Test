 document.addEventListener('DOMContentLoaded', function() {
            const loginBtn = document.getElementById('login-btn');
            const usernameInput = document.getElementById('username');
            const passwordInput = document.getElementById('password');
            const sqlQueryElement = document.getElementById('sql-query');
            const resultElement = document.getElementById('result');
            const usersTable = document.getElementById('users-table');
            
            // Sample user database
            let users = [
                { id: 1, username: 'admin', password: 'password', email: 'admin@example.com', role: 'administrator' },
                { id: 2, username: 'john', password: '123456', email: 'john@example.com', role: 'user' },
                { id: 3, username: 'jane', password: 'qwerty', email: 'jane@example.com', role: 'user' }
            ];
            
            // Other tables in the database
            const products = [
                { id: 1, name: 'Laptop', price: 999.99 },
                { id: 2, name: 'Smartphone', price: 699.99 },
                { id: 3, name: 'Tablet', price: 399.99 }
            ];
            
            loginBtn.addEventListener('click', function() {
                const username = usernameInput.value;
                const password = passwordInput.value;
                
                // Generate the SQL query (for demonstration)
                const sqlQuery = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
                sqlQueryElement.textContent = sqlQuery;
                
                // Check for SQL injection patterns
                if (isSqlInjection(username) || isSqlInjection(password)) {
                    // Simulate what happens when SQL injection is successful
                    handleSqlInjection(username, password);
                } else {
                    // Normal authentication process
                    const user = users.find(u => u.username === username && u.password === password);
                    
                    if (user) {
                        resultElement.innerHTML = `<span class="success">Login successful!</span>\n\nUser ID: ${user.id}\nUsername: ${user.username}\nEmail: ${user.email}\nRole: ${user.role}`;
                        highlightUserInTable(user.id);
                    } else {
                        resultElement.innerHTML = `<span class="failure">Login failed. Invalid username or password.</span>`;
                        clearHighlights();
                    }
                }
            });
            
            function isSqlInjection(input) {
                // Check for common SQL injection patterns
                const patterns = [
                    /'.*--/,
                    /'.*;/,
                    /OR.*=.*/,
                    /UNION.*SELECT/,
                    /SELECT.*FROM/,
                    /DROP.*TABLE/,
                    /INSERT.*INTO/,
                    /DELETE.*FROM/,
                    /UPDATE.*SET/,
                    /'.*'.*'/
                ];
                
                return patterns.some(pattern => pattern.test(input));
            }
            
            function handleSqlInjection(username, password) {
                // Reset table highlights
                clearHighlights();
                
                // Simulate different outcomes based on injection type
                if (username.includes("' --")) {
                    // Comment out the rest of the query
                    const user = users.find(u => u.username === "admin");
                    resultElement.innerHTML = `<span class="success">Login successful! (SQL Injection)</span>\n\nUser ID: ${user.id}\nUsername: ${user.username}\nEmail: ${user.email}\nRole: ${user.role}\n\n<strong>Vulnerability:</strong> The comment (--) tricked the system into ignoring the password check.`;
                    highlightUserInTable(user.id);
                } else if (username.includes("' OR '1'='1") || password.includes("' OR '1'='1")) {
                    // Always true condition
                    resultElement.innerHTML = `<span class="success">Login successful! (SQL Injection)</span>\n\nAll users in database:\n\n${users.map(u => `ID: ${u.id} | Username: ${u.username} | Email: ${u.email} | Role: ${u.role}`).join('\n')}\n\n<strong>Vulnerability:</strong> The 'OR 1=1' condition made the query return all users.`;
                    highlightAllUsers();
                } else if (username.includes("UNION SELECT")) {
                    // UNION attack
                    if (username.includes("information_schema.columns")) {
                        resultElement.innerHTML = `<span class="success">Database structure extracted! (SQL Injection)</span>\n\nTable: users\nColumns: id, username, password, email, role\n\nTable: products\nColumns: id, name, price\n\n<strong>Vulnerability:</strong> UNION SELECT retrieved database structure information.`;
                    } else {
                        resultElement.innerHTML = `<span class="success">Login successful! (SQL Injection)</span>\n\nDatabase version: PostgreSQL 13.2\nCurrent user: postgres\n\n<strong>Vulnerability:</strong> UNION SELECT retrieved information from other tables.`;
                    }
                } else if (username.includes("DROP TABLE")) {
                    // Drop table attack
                    users = []; // Simulate dropping the table
                    updateUsersTable();
                    resultElement.innerHTML = `<span class="success">Table dropped! (SQL Injection)</span>\n\nThe users table has been deleted from the database.\n\n<strong>Vulnerability:</strong> The application allowed execution of multiple queries.`;
                } else {
                    resultElement.innerHTML = `<span class="success">Login successful! (SQL Injection)</span>\n\nUnknown injection technique detected.`;
                }
            }
            
            function highlightUserInTable(userId) {
                clearHighlights();
                const rows = usersTable.getElementsByTagName('tr');
                for (let i = 1; i < rows.length; i++) {
                    const cells = rows[i].getElementsByTagName('td');
                    if (parseInt(cells[0].textContent) === userId) {
                        rows[i].classList.add('highlight');
                        break;
                    }
                }
            }
            
            function highlightAllUsers() {
                clearHighlights();
                const rows = usersTable.getElementsByTagName('tr');
                for (let i = 1; i < rows.length; i++) {
                    rows[i].classList.add('highlight');
                }
            }
            
            function clearHighlights() {
                const rows = usersTable.getElementsByTagName('tr');
                for (let i = 1; i < rows.length; i++) {
                    rows[i].classList.remove('highlight');
                }
            }
            
            function updateUsersTable() {
                const tbody = usersTable.getElementsByTagName('tbody')[0];
                if (!tbody) return;
                
                // Clear existing rows (except header)
                while (tbody.rows.length > 1) {
                    tbody.deleteRow(1);
                }
                
                // Add users to table
                users.forEach(user => {
                    const row = tbody.insertRow();
                    row.insertCell(0).textContent = user.id;
                    row.insertCell(1).textContent = user.username;
                    row.insertCell(2).textContent = user.password;
                    row.insertCell(3).textContent = user.email;
                    row.insertCell(4).textContent = user.role;
                });
                
                // If no users, show empty message
                if (users.length === 0) {
                    const row = tbody.insertRow();
                    const cell = row.insertCell(0);
                    cell.colSpan = 5;
                    cell.textContent = "No data available (table dropped)";
                    cell.style.textAlign = "center";
                    cell.style.color = "#e74c3c";
                }
            }
        });
        
        function loadExample(exampleNum) {
            const usernameInput = document.getElementById('username');
            const passwordInput = document.getElementById('password');
            
            switch(exampleNum) {
                case 1:
                    usernameInput.value = "admin' --";
                    passwordInput.value = "anything";
                    break;
                case 2:
                    usernameInput.value = "' OR '1'='1";
                    passwordInput.value = "' OR '1'='1";
                    break;
                case 3:
                    usernameInput.value = "' UNION SELECT table_name, column_name, null, null, null FROM information_schema.columns --";
                    passwordInput.value = "anything";
                    break;
                case 4:
                    usernameInput.value = "admin'; DROP TABLE users; --";
                    passwordInput.value = "anything";
                    break;
            }
            
            // Trigger the login button click to show the result
            document.getElementById('login-btn').click();
        }