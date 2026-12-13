describe('Autenticação com JWT', () => {
    it('Rejeita token inválido', () => {
        cy.request({
            method: 'GET',
            url: 'http://localhost:3000/api/auth/me',
            headers: {
                Authorization: 'Bearer token-invalido',
            },
            failOnStatusCode: false,
        }).then((resposta) => {
            expect(resposta.status).to.equal(401)
            expect(resposta.body.error.code).to.equal('INVALID_TOKEN')
        })
    })
})