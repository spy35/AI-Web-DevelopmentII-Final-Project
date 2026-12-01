const Sequelize = require('sequelize');

module.exports = class Participant extends Sequelize.Model {
    static init(sequelize) {
        return super.init({
            // id 컬럼은 기본적으로 자동 생성됨 (기본키, auto_increment)
            score: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0, // 챌린지 점수 (기본값: 0, 필수 입력)
            },
        }, {
            sequelize,
            timestamps: false,
            modelName: 'Participant',
            tableName: 'challenge_participants',
            charset: 'utf8mb4',
            collate: 'utf8mb4_general_ci',
        });
    }

    static associate(db) {
        // participants 테이블에 'challengeId'라는 외래키 컬럼이 자동 생성됨
        db.Participant.belongsTo(db.Challenge, { foreignKey: 'challengeId', targetKey: 'id', onDelete: 'CASCADE' });
        // participants 테이블에 'userId'라는 외래키 컬럼이 자동 생성됨
        db.Participant.belongsTo(db.User, { foreignKey: 'userId', targetKey: 'id', onDelete: 'CASCADE' });
    }
};
