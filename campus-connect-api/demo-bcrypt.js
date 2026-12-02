import bcrypt from 'bcryptjs';

const hash1 = await bcrypt.hash('mypassword', 10);
const hash2 = await bcrypt.hash('mypassword', 10);

console.log(hash1);
console.log(hash2);

console.log('Same password, same hash?', hash1 === hash2);
console.log('Right password:', await bcrypt.compare('mypassword', hash1));
console.log('Wrong password:', await bcrypt.compare('wrong', hash1));