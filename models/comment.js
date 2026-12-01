const Sequelize = require('sequelize');

module.exports = class Comment extends Sequelize.Model {
    static init(sequelize) {
        return super.init({
            // id 컬럼은 기본적으로 자동 생성됨 (기본키, auto_increment)
            comment: {
                type: Sequelize.STRING(500),
                allowNull: false, // 댓글 내용 (필수 입력)
            },
            likes: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0, // 좋아요 수 (기본값: 0)
            },
        }, {
            sequelize,
            timestamps: false,
            modelName: 'Comment',
            tableName: 'comments', // 댓글 테이블명 (MySQL에서 생성)
            charset: 'utf8mb4',
            collate: 'utf8mb4_general_ci',
        });
    }

    static associate(db) {
        // comments 테이블에 'challengeId'라는 외래키 컬럼이 자동 생성됨
        db.Comment.belongsTo(db.Challenge, { foreignKey: 'challengeId', targetKey: 'id', onDelete: 'CASCADE' });
        // comments 테이블에 'userId'라는 외래키 컬럼이 자동 생성됨
        db.Comment.belongsTo(db.User, { foreignKey: 'userId', targetKey: 'id', onDelete: 'CASCADE' });
    }
};
