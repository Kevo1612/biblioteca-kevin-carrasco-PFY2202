const { buildSchema } = require('graphql');
const data = require('./data');

// Esquema GraphQL del backend mock (consultas de solo lectura).
const schema = buildSchema(`
  type BookSummary {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    genre: String!
  }

  type UserSummary {
    id: ID!
    name: String!
    email: String!
  }

  type BorrowerLoan {
    id: ID!
    loanDate: String!
    dueDate: String!
    status: String!
    user: UserSummary!
  }

  type UserLoan {
    id: ID!
    loanDate: String!
    dueDate: String!
    returnDate: String
    status: String!
    book: BookSummary!
  }

  type BookBorrowers {
    bookId: ID!
    borrowers: [BorrowerLoan!]!
  }

  type BookDetail {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    genre: String!
    totalCopies: Int!
    borrowedCopies: Int!
    availableCopies: Int!
    borrowers: [BorrowerLoan!]!
  }

  type UserDetail {
    id: ID!
    name: String!
    email: String!
    activeLoans: Int!
    loans: [UserLoan!]!
  }

  type Query {
    borrowersByBooks(bookIds: [ID!]!): [BookBorrowers!]!
    bookDetail(id: ID!): BookDetail
    userDetail(id: ID!): UserDetail
  }
`);

const rootValue = {
  borrowersByBooks: ({ bookIds }) =>
    bookIds.map((bookId) => ({ bookId, borrowers: data.getBorrowers(bookId) })),
  bookDetail: ({ id }) => data.getBookDetail(id),
  userDetail: ({ id }) => data.getUserDetail(id),
};

module.exports = { schema, rootValue };
