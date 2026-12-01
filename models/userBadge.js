const Sequelize = require('sequelize');

module.exports = class UserBadge extends Sequelize.Model {
    static init(sequelize) {
        return super.init({
            // id 컬럼은 기본적으로 자동 생성됨 (기본키, auto_increment)
            isEquipped: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false, // 뱃지 장착 여부 (기본값: false, 필수 입력)
            },
        }, {
            sequelize,
            timestamps: false,
            modelName: 'UserBadge',
            tableName: 'user_badges',
            charset: 'utf8mb4',
            collate: 'utf8mb4_general_ci',
        });
    }

    static associate(db) {
        // user_badges 테이블에 'userId'라는 외래키 컬럼이 자동 생성됨
        db.UserBadge.belongsTo(db.User, { foreignKey: 'userId', targetKey: 'id', onDelete: 'CASCADE' });
        // user_badges 테이블에 'badgeId'라는 외래키 컬럼이 자동 생성됨
        db.UserBadge.belongsTo(db.Badge, { foreignKey: 'badgeId', targetKey: 'id', onDelete: 'CASCADE' });
    }
};
