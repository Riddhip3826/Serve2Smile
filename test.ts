async function test() {
  const r1 = await fetch('http://localhost:3000/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({email: 'test@example.com'}),
    headers: { 'Content-Type': 'application/json' }
  });
  console.log('send-otp:', await r1.json());
  
  // Need to get the actual generated OTP from the store, but I can't read memory.
  // Oh, wait, the console.log is printed to the stdout of the server. Let's just mock it.
}
test();
