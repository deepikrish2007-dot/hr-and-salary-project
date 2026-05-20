import db from './config/db.js';

const sql = `
  SELECT TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME 
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
  WHERE REFERENCED_TABLE_NAME = 'Employee'
`;

db.query(sql, (err, results) => {
  if (err) console.error(err);
  else console.log("Foreign keys referencing Employee:", results);
  
  process.exit();
});
