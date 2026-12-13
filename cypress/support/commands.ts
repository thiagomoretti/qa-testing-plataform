declare global {
  namespace Cypress {
    interface Chainable {
      loginUi(email?: string, password?: string): Chainable<any>
      apiLogin(email?: string, password?: string): Chainable<any>
      apiRequest(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', endpoint: string, body?: object): Chainable<any>
    }
  }
}

export {}

Cypress.Commands.add('loginUi', (email = 'admin@qa.local', password = 'Admin@123') => {
  cy.visit('/login')
  cy.get('input[type="email"]').clear().type(email)
  cy.get('input[type="password"]').clear().type(password)
  cy.contains('button', 'Entrar').click()
  cy.location('pathname').should('eq', '/dashboard')
})

Cypress.Commands.add('apiLogin', (email = 'admin@qa.local', password = 'Admin@123') => {
  return cy.request({
    method: 'POST',
    url: 'http://localhost:3000/api/auth/login',
    body: { email, password },
  })
})

Cypress.Commands.add('apiRequest', (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', endpoint: string, body?: object) => {
  return cy.apiLogin().then((response) => {
    return cy.request({
      method,
      url: `http://localhost:3000/api${endpoint}`,
      headers: { Authorization: `Bearer ${response.body.token}` },
      body,
      failOnStatusCode: false,
    })
  })
})
