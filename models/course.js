'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Course extends Model {

    // Each course belongs to one user.
    // I'm using belongsTo because a course needs to be connected
    // to the person who created it.
    static associate(models) {
      Course.belongsTo(models.User, {
        // This matches the userId field in my Courses table.
        foreignKey: {
          fieldName: 'userId',
          allowNull: false,
        },
      });
    }
  }

   Course.init(
    {
      // Every course needs a title.
      title: {
        type: DataTypes.STRING,
         allowNull: false,
      validate: {
        notNull: { msg: 'A title is required' },
        notEmpty: { msg: 'Please provide a title' },
      },
    },
      // I'm using TEXT instead of STRING because descriptions
      // might be longer than a regular short text field.
      description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'A description is required' },
        notEmpty: { msg: 'Please provide a description' },
      },
    },
      // These two fields provide additional course information,
      // but they aren't required by the project instructions.
      estimatedTime: {
        type: DataTypes.STRING
      },

      materialsNeeded: {
        type: DataTypes.STRING
      }
    },
    {
      sequelize,
      modelName: 'Course'
    }
  );

  return Course;
};
