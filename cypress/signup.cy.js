// Signup + email verification with a disposable Mailfly inbox.
//
// Set MAILFLY_KEY in cypress.env.json or via CYPRESS_MAILFLY_KEY.

const API = 'https://api.mailfly.email';

function authHeaders() {
  const key = Cypress.env('MAILFLY_KEY');
  if (!key) throw new Error('Set MAILFLY_KEY (cypress.env.json or CYPRESS_MAILFLY_KEY)');
  return { Authorization: `Bearer ${key}` };
}

describe('signup with email verification', () => {
  it('creates an account and verifies the emailed code', () => {
    // 1. create a throwaway inbox
    cy.request({
      method: 'POST',
      url: `${API}/v1/inboxes`,
      headers: authHeaders(),
    }).then((res) => {
      const inbox = res.body; // { id, address, token }

      // 2. run the signup flow
      cy.visit('https://your-app.example/signup');
      cy.get('#email').type(inbox.address);
      cy.get('#password').type('Sup3r-Secret!');
      cy.get('button[type=submit]').click();

      // 3. long-poll for the code
      cy.request({
        url: `${API}/v1/inboxes/${inbox.id}/otp`,
        qs: { token: inbox.token, wait: 30 },
        headers: authHeaders(),
        timeout: 35000,
      }).then((otp) => {
        const code = otp.body.code;
        expect(code).to.match(/^\d{4,8}$/);

        // 4. finish verification
        cy.get('#otp').type(code);
        cy.get('#verify').click();
        cy.get('#welcome').should('be.visible');

        // 5. burn the inbox
        cy.request({
          method: 'DELETE',
          url: `${API}/v1/inboxes/${inbox.id}`,
          qs: { token: inbox.token },
          headers: authHeaders(),
        });
      });
    });
  });
});
