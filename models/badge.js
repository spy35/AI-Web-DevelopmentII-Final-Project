const Sequelize = require('sequelize');

module.exports = class Badge extends Sequelize.Model {
    static init(sequelize) {
        return super.init({
            // id 컬럼은 기본적으로 자동 생성됨 (기본키, auto_increment)
            name: {
                type: Sequelize.STRING(100),
                allowNull: false, // 뱃지 이름 (필수 입력)
            },
            description: {
                type: Sequelize.STRING(255),
                allowNull: true, // 뱃지 설명 (선택 입력)
            },
            requiredCount: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 1, // 뱃지 획득을 위한 실천 횟수 (기본값: 1, 필수 입력)
            },
        }, {
            sequelize,
            timestamps: false,
            modelName: 'Badge',
            tableName: 'badges',
            charset: 'utf8mb4',
            collate: 'utf8mb4_general_ci',
        });
    }

    static associate(db) {
        // badges 테이블과 user_badges 테이블 간의 관계 설정
        db.Badge.hasMany(db.UserBadge, { foreignKey: 'badgeId', sourceKey: 'id', onDelete: 'CASCADE' });
    }
};
