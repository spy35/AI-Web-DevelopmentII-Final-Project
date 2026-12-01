const Sequelize = require('sequelize');

module.exports = class Challenge extends Sequelize.Model {
    static init(sequelize) {
        return super.init({
            title: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true, // 챌린지 설명 (선택 입력)
            },
        }, {
            sequelize,
            timestamps: false,
            modelName: 'Challenge',
            tableName: 'challenges',
            charset: 'utf8mb4',
            collate: 'utf8mb4_general_ci',
        });
    }

    static associate(db) {
        // challenges 테이블에 'creatorId'라는 외래키 컬럼이 자동 생성됨
        db.Challenge.belongsTo(db.User, { foreignKey: 'creatorId', targetKey: 'id', onDelete: 'CASCADE' });
        // challenges 테이블과 participants 테이블 간의 관계 설정
        db.Challenge.hasMany(db.Participant, { foreignKey: 'challengeId', sourceKey: 'id', onDelete: 'CASCADE' });
        // challenges 테이블과 comments 테이블 간의 관계 설정
        db.Challenge.hasMany(db.Comment, { foreignKey: 'challengeId', sourceKey: 'id', onDelete: 'CASCADE' });
    }
};
