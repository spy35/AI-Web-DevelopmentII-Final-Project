const Sequelize = require('sequelize');

module.exports = class RoutineLog extends Sequelize.Model {
    static init(sequelize) {
        return super.init({
            // id 컬럼은 기본적으로 자동 생성됨 (기본키, auto_increment)
            checkDate: {
                type: Sequelize.STRING(20),
                allowNull: false, // 실천 날짜 (필수 입력)
            },
            status: {
                type: Sequelize.STRING(20),
                allowNull: false,
                defaultValue: 'DONE', // 실천 상태 (기본값: DONE, 'DONE', 'SKIP', 'FAIL' 중 하나, 필수 입력)
            },
            memo: {
                type: Sequelize.STRING(255),
                allowNull: true,
                defaultValue: '', // 실천 메모 (기본값: 빈 문자열, 선택 입력)
            },
        }, {
            sequelize,
            timestamps: false,
            modelName: 'RoutineLog',
            tableName: 'routine_logs', // 루틴 실천 기록 테이블명 (MySQL에서 생성)
            charset: 'utf8mb4',
            collate: 'utf8mb4_general_ci',
        });
    }

    static associate(db) {
        // routines 테이블과 routine_logs 테이블 간의 관계 설정
        db.RoutineLog.belongsTo(db.Routine, { foreignKey: 'routineId', targetKey: 'id', onDelete: 'CASCADE' });
        // users 테이블과 routine_logs 테이블 간의 관계 설정
        db.RoutineLog.belongsTo(db.User, { foreignKey: 'userId', targetKey: 'id', onDelete: 'CASCADE' });
    }
};
