'use strict';

// I'm importing Model so I can create a Sequelize model.
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {

    // I'm setting up the relationship between Users and Courses.
    // One user can create multiple courses, so I'm using hasMany.
    static associate(models) {
      User.hasMany(models.Course, {
        // This is the field that connects each course back to its owner.
        foreignKey: {
          fieldName: 'userId',
          allowNull: false,
        },
      });
    }
  }

 User.init(
    {
      // A first name is required whenever a new user is created.
      firstName: {
         type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'A first name is required' },
        notEmpty: { msg: 'Please provide a first name' },
      },
    },
      // Same idea here. I don't want users creating accounts
      // without providing their last name.
      lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'A last name is required' },
        notEmpty: { msg: 'Please provide a last name' },
      },
    },
       // I'm requiring an email address and making sure it looks
      // like a real email address. I also don't want duplicate accounts.     
      emailAddress: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notNull: { msg: 'An email address is required' },
        notEmpty: { msg: 'Please provide an email address' },
      },
    },
      // The password is required, but I'll make sure it's hashed
      // before it gets saved to the database in my User POST route.
      password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'A password is required' },
        notEmpty: { msg: 'Please provide a password' },
        isEmail: { msg: 'Please provide a valid email address' },
      },
    },
  }, {
    sequelize,
    modelName: 'User',
  });

  return User;
};