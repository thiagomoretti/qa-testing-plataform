describe('Abrir o site', () => {
    beforeEach(() => {
        cy.visit('/login')
    })
})

it('Realiza login de Administrador com sucesso', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('admin@qa.local')
    cy.get('.password-field > input').type('Admin@123')
    cy.get('.primary-button').click()
    cy.get('.topbar-user > :nth-child(2) > strong').should('contain.text', 'Administrador QA')
    cy.get('h1').should('contain.text', 'Dashboard')
})

it('Falha ao realizar login com usuário inválido', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('usuario3@qa.local')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
    cy.get('.alert').should('contain.text', 'Invalid email or password')
})

it('Realiza login com sucesso usuário comum', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('user@qa.local')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
    cy.get('.topbar-user > :nth-child(2) > strong').should('contain.text', 'Usuario QA 1')
    cy.get('h1').should('contain.text', 'Dashboard')
})

it('Realizar login com campo vazio', () => {
    cy.visit('/login')
    cy.get('.primary-button').click()
    cy.get('.alert').should('contain.text', 'Informe email e senha.')
})

it('Realizar login com e-mail com letras maiúsculas', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('USER@QA.LOCAL')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
})

it('Realizar login com e-mail válido e recarregar a página', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('user@qa.local')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
    cy.get('.topbar-user > :nth-child(2) > strong').should('contain.text', 'Usuario QA 1')
    cy.reload()
})

it('Realizar o login e logout em seguida', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('user@qa.local')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
    cy.get('.topbar-user > :nth-child(2) > strong').should('contain.text', 'Usuario QA 1')
    cy.get('.icon-button').click()
    cy.get('h2').should('contain.text', 'Entre na sua conta')    
})

it('Realizar o login e logout, e entrar novamente', () => {
    cy.visit('/login')
    cy.get(':nth-child(2) > input').type('user@qa.local')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
    cy.get('.topbar-user > :nth-child(2) > strong').should('contain.text', 'Usuario QA 1')
    cy.get('.icon-button').click()
    cy.get('h2').should('contain.text', 'Entre na sua conta')
    cy.get(':nth-child(2) > input').type('user@qa.local')
    cy.get('.password-field > input').type('User@123')
    cy.get('.primary-button').click()
    cy.get('.topbar-user > :nth-child(2) > strong').should('contain.text', 'Usuario QA 1')
})




