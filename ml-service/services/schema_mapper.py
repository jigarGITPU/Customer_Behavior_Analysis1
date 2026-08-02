from rapidfuzz import fuzz

class SchemaMapper:
    def __init__(self):
        self.customer_schema = ['CustomerID', 'Gender', 'Age', 'Tenure', 'MonthlyCharges', 'Contract', 'Email', 'Phone', 'Churn']
        self.employee_schema = ['EmployeeID', 'Department', 'JobRole', 'Education', 'MonthlyIncome', 'YearsAtCompany', 'OverTime', 'PerformanceRating', 'Attrition']
        self.aliases = {
            'CustomerID': ['Cust_ID', 'ID', 'Client_ID', 'Customer_ID'],
            'EmployeeID': ['Emp_ID', 'ID', 'Staff_ID', 'Employee_ID']
        }
    
    def map_schema(self, column_names, retention_type):
        target_schema = self.customer_schema if retention_type == 'customer' else self.employee_schema
        mappings = []
        
        for col in column_names:
            best_match = None
            best_score = 0
            match_method = 'none'
            
            if col in target_schema:
                best_match = col
                best_score = 100
                match_method = 'exact'
            else:
                for t_col in target_schema:
                    if t_col in self.aliases and col in self.aliases[t_col]:
                        best_match = t_col
                        best_score = 100
                        match_method = 'alias'
                        break
                
                if not best_match:
                    for t_col in target_schema:
                        r = fuzz.ratio(col.lower(), t_col.lower())
                        pr = fuzz.partial_ratio(col.lower(), t_col.lower())
                        ts = fuzz.token_sort_ratio(col.lower(), t_col.lower())
                        
                        score = (r * 0.5) + (pr * 0.3) + (ts * 0.2)
                        
                        if score > best_score:
                            best_score = score
                            best_match = t_col
                            match_method = 'fuzzy'
            
            status = 'unmapped'
            if best_score >= 85:
                status = 'auto'
            elif best_score >= 60:
                status = 'suggested'
                
            mappings.append({
                'sourceColumn': col,
                'targetColumn': best_match if status != 'unmapped' else None,
                'confidence': round(best_score, 2),
                'method': match_method,
                'status': status
            })
            
        return mappings
