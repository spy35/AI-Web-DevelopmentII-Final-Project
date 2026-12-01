const express = require('express');
const { RoutineLog, Routine } = require('../models'); // 

const router = express.Router();

// 1. 일일 실천 기록 생성 (POST /log/create)
// 유저가 특정 루틴을 실천한 결과를 routine_logs 테이블에 기록하는 API
router.post('/create', async (req, res, next) => {
    try {
        const log = await RoutineLog.create({
            routineId: req.body.routineId, // 어떤 루틴에 대한 실천 기록인지(외래키)
            userId: req.body.userId, // 누가 실천했는지(외래키)
            checkDate: req.body.checkDate, // 실천 날짜
            status: req.body.status || 'DONE', // 실천 상태 (기본값: DONE)
            memo: req.body.memo || '' // 실천 메모 (기본값: 빈 문자열)
        });
        res.status(201).json(log); // 201 Created 상태 코드와 함께 생성된 실천 기록 반환
    } catch (err) {
        next(err);
    }
});

// 2. 특정 날짜의 실천 기록 + 루틴 정보 JOIN 조회 (GET /log/daily/:date)
// 특정 날짜에 기록된 모든 실천 기록을 조회하고, 각 기록에 해당하는 루틴의 제목과 카테고리도 함께 반환하는 API
router.get('/daily/:date', async (req, res, next) => {
    try {
        const logs = await RoutineLog.findAll({
            where: { checkDate: req.params.date }, // URL의 :date 값과 일치하는 실천 기록만 조회
            include: [{ model: Routine, attributes: ['title', 'category'] }] // 연결된 routines 테이블에서 title과 category만 조회
        });
        res.status(200).json(logs);
    } catch (err) {
        next(err);
    }
});

// 3. 특정 유저의 전체 실천 기록 + 루틴 정보 JOIN 조회 (GET /log/user/:userId)
// 특정 유저가 기록한 모든 실천 기록을 조회하고, 각 기록에 해당하는 루틴의 제목과 카테고리도 함께 반환하는 API
router.get('/user/:userId', async (req, res, next) => {
    try {
        const logs = await RoutineLog.findAll({
            where: { userId: req.params.userId }, // URL의 :userId 값과 일치하는 실천 기록만 조회
            include: [{ model: Routine, attributes: ['title', 'category'] }] // 어떤 루틴인지 함께 표시
        });
        res.status(200).json(logs);
    } catch (err) {
        next(err);
    }
});

// 4. 특정 유저의 실천 성공(DONE)/실패(FAIL) 통계 조회 (GET /log/stats/:userId)
// 특정 유저가 기록한 실천 기록 중 DONE과 FAIL 상태의 개수를 각각 조회하고, 총 개수도 함께 반환하는 API
router.get('/stats/:userId', async (req, res, next) => {
    try {
        // DONE 상태의 실천 기록 수 조회
        const doneCount = await RoutineLog.count({
            where: { userId: req.params.userId, status: 'DONE' }
        });
        // FAIL 상태의 실천 기록 수 조회
        const failCount = await RoutineLog.count({
            where: { userId: req.params.userId, status: 'FAIL' }
        });
        // 통계 결과(성공, 실패)를 JSON 형태로 반환
        res.status(200).json({
            userId: req.params.userId,
            doneCount,
            failCount,
            totalCount: doneCount + failCount
        });
    } catch (err) {
        next(err);
    }
});

// 5. 실천 기록 메모 및 상태 수정 (PUT /log/:id)
// 특정 실천 기록의 메모와 상태를 수정하는 API
router.put('/:id', async (req, res, next) => {
    try {
        await RoutineLog.update({
            status: req.body.status,
            memo: req.body.memo
        }, {
            where: { id: req.params.id }
        });
        const updated = await RoutineLog.findOne({ where: { id: req.params.id } });
        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
});

// 6. 실천 기록 삭제 (DELETE /log/:id)
// 특정 실천 기록을 삭제하는 API
router.delete('/:id', async (req, res, next) => {
    try {
        await RoutineLog.destroy({ where: { id: req.params.id } });
        res.status(200).json({ message: '실천 기록 삭제 완료' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
