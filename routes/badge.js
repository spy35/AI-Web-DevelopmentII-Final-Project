const express = require('express');
const { Badge, UserBadge, RoutineLog } = require('../models'); // 배지 모델과 유저 배지 모델, 루틴 실천 기록 모델을 가져옴

const router = express.Router();

// 1. 새 배지 도감 등록 (POST /badge/create)
// 관리자가 새로운 배지를 등록하면, 해당 정보를 badges 테이블에 저장하는 API
router.post('/create', async (req, res, next) => {
    try {
        const badge = await Badge.create({
            name: req.body.name, // 뱃지 이름 (필수 입력)
            description: req.body.description || '', // 뱃지 설명 (선택 입력, 기본값: 빈 문자열)
            requiredCount: req.body.requiredCount || 1 // 뱃지 획득을 위한 실천 횟수 (기본값: 1, 필수 입력)
        });
        res.status(201).json(badge);
    } catch (err) {
        next(err);
    }
});

// 2. 전체 배지 도감 목록 조회 (GET /badge)
// 모든 배지를 조회하는 API
router.get('/', async (req, res, next) => {
    try {
        const badges = await Badge.findAll();
        res.status(200).json(badges);
    } catch (err) {
        next(err);
    }
});

// 3. [핵심 DB 연동] 실천 횟수 검증 후 배지 획득 (POST /badge/:id/claim)
// 유저가 특정 배지를 획득하려고 할 때, 해당 배지의 requiredCount와 유저의 DONE 실천 횟수를 비교하여 조건 충족 시 user_badges 테이블에 기록하는 API
router.post('/:id/claim', async (req, res, next) => {
    try {
        // 해당 배지가 존재하는지 확인
        const badge = await Badge.findOne({ where: { id: req.params.id } });
        if (!badge) return res.status(404).json({ message: '존재하지 않는 배지입니다.' });

        // RoutineLog 테이블에서 해당 유저의 'DONE' 횟수 카운트
        const doneCount = await RoutineLog.count({
            where: { userId: req.body.userId, status: 'DONE' }
        });

        // 유저의 DONE 횟수가 배지의 requiredCount보다 적으면 획득 불가(400 Bad Request)
        if (doneCount < badge.requiredCount) {
            return res.status(400).json({
                message: `실천 횟수가 부족합니다. (현재: ${doneCount}회 / 필요: ${badge.requiredCount}회)`
            });
        }

        // 이미 해당 배지를 획득했는지 확인 (중복 수령 방지)
        const alreadyHas = await UserBadge.findOne({
            where: { userId: req.body.userId, badgeId: badge.id }
        });
        if (alreadyHas) return res.status(400).json({ message: '이미 획득한 배지입니다.' });

        const userBadge = await UserBadge.create({
            userId: req.body.userId,
            badgeId: badge.id,
            isEquipped: false
        });
        res.status(201).json(userBadge);
    } catch (err) {
        next(err);
    }
});

// 4. 특정 유저가 획득한 배지 목록 조회 (GET /badge/user/:userId)
// 유저가 획득한 모든 배지를 조회하고, 각 배지의 이름과 설명도 함께 반환하는 API
router.get('/user/:userId', async (req, res, next) => {
    try {
        const userBadges = await UserBadge.findAll({
            where: { userId: req.params.userId },
            include: [{ model: Badge }] // 연결된 badges 테이블에서 name과 description만 조회
        });
        res.status(200).json(userBadges);
    } catch (err) {
        next(err);
    }
});

// 5. 대표 배지 장착 상태 변경 (PATCH /badge/equip/:userBadgeId)
// 유저가 획득한 배지 중 특정 배지를 대표 배지로 장착(기존 장착 배지 자동 해제, 단일 장착)하거나 해제하는 API
router.patch('/equip/:userBadgeId', async (req, res, next) => {
    try {
        // 장착 상태를 변경할 대상 보유 배지 조회
        const target = await UserBadge.findOne({ where: { id: req.params.userBadgeId } });
        if (!target) return res.status(404).json({ message: '보유한 배지 내역을 찾을 수 없습니다.' });

        // 새 배지를 대표 배지로 장착(true)할 때 기존에 장착 중이던 다른 배지를 자동 해제
        if (req.body.isEquipped) {
            await UserBadge.update(
                { isEquipped: false },
                { where: { userId: target.userId } }
            );
        }

        await UserBadge.update({
            isEquipped: req.body.isEquipped
        }, {
            where: { id: req.params.userBadgeId }
        });
        const updated = await UserBadge.findOne({ where: { id: req.params.userBadgeId } });
        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
});

// 6. 배지 삭제 (DELETE /badge/:id)
// 관리자가 특정 배지를 삭제하면, 해당 배지와 관련된 모든 유저 배지 기록도 함께 삭제되는 API
router.delete('/:id', async (req, res, next) => {
    try {
        await Badge.destroy({ where: { id: req.params.id } });
        res.status(200).json({ message: '배지 삭제 완료' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
