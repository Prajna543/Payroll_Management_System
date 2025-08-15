-- Sample data for testing
INSERT INTO employees (name, age, ctc, leave_balance) VALUES 
('John Doe', 30, 360000.0, 5),
('Jane Smith', 28, 480000.0, 6),
('Mike Johnson', 35, 600000.0, 7),
('Sarah Wilson', 32, 420000.0, 5),
('David Brown', 29, 540000.0, 6);

-- Sample leave records
INSERT INTO leave_records (employee_id, approved_leaves, month) VALUES
(1, 3, '2024-01'),
(2, 7, '2024-01'),
(3, 2, '2024-01'),
(4, 6, '2024-01'),
(5, 4, '2024-01'),
(1, 5, '2024-02'),
(2, 3, '2024-02'),
(3, 8, '2024-02'),
(4, 2, '2024-02'),
(5, 6, '2024-02');