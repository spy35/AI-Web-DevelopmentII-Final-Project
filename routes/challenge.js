const express = require('express');
const { Challenge, Participant, User } = require('../models');

const router = express.Router();

// 1. 그룹 챌린지 개설 (POST /challenge/create)
// 유저가 새로운 그룹 챌린지를 생성하면, 해당 정보를 challenges 테이블에 저장하는 API
router.post('/create', async (req, res, next) => {
    try {
        const challenge = await Challenge.create({
            creatorId: req.body.creatorId, // 챌린지를 생성한 유저의 ID (외래키)
            title: req.body.title, // 챌린지 제목
            description: req.body.description || '' // 챌린지 설명 (선택 입력, 기본값: 빈 문자열)
        });
        res.status(201).json(challenge);
    } catch (err) {
        next(err);
    }
});

// 2. 전체 챌린지 목록 조회 (GET /challenge)
// 모든 챌린지를 조회하고, 각 챌린지에 참가한 참가자 정보도 함께 반환하는 API
router.get('/', async (req, res, next) => {
    try {
        const challenges = await Challenge.findAll({
            include: [{ model: Participant }] // 각 챌린지에 참가한 참가자 정보도 함께 조회
        });
        res.status(200).json(challenges);
    } catch (err) {
        next(err);
    }
});

// 3. 챌린지 참가 신청 (POST /challenge/:id/join)
// 특정 챌린지에 참가 신청을 하면, 중복 참가 여부를 확인한 뒤 participants 테이블에 참가자 정보를 저장하는 API
router.post('/:id/join', async (req, res, next) => {
    try {
        // 참가하려는 챌린지 방이 존재하는지 조회
        const challenge = await Challenge.findOne({
            where: { id: req.params.id }
        });
        if (!challenge) {
            return res.status(404).json({ message: '존재하지 않는 챌린지입니다.' });
        }

        // 이미 해당 챌린지에 참가 중인지 조회 (중복 참가 방지)
        const existingParticipant = await Participant.findOne({
            where: { challengeId: req.params.id, userId: req.body.userId }
        });
        if (existingParticipant) {
            return res.status(400).json({ message: '이미 참가 중인 챌린지입니다.' });
        }

        const participant = await Participant.create({
            challengeId: req.params.id, // 참가하려는 챌린지의 ID (외래키)
            userId: req.body.userId, // 참가 신청한 유저의 ID (외래키)
            score: 0 // 참가자의 초기 점수 (기본값: 0)
        });
        res.status(201).json(participant);
    } catch (err) {
        next(err);
    }
});

// 4. 참가자 챌린지 달성 점수 업데이트 (PATCH /challenge/:id/score)
// 특정 챌린지 참가자의 점수를 업데이트하는 API (점수 추가)
router.patch('/:id/score', async (req, res, next) => {
    try {
        // 해당 챌린지에 참가한 참가자 정보를 조회
        const participant = await Participant.findOne({
            where: { challengeId: req.params.id, userId: req.body.userId }
        });
        // 참가자가 존재하지 않으면 404 Not Found 응답
        if (!participant) {
            return res.status(404).json({ message: '참가자를 찾을 수 없습니다.' });
        }
        // 점수 업데이트 (기본값: 10점 추가, req.body.addScore가 있으면 해당 값으로 추가)
        participant.score += (req.body.addScore || 10);
        // 변경된 점수를 DB에 저장 (UPDATE)
        await participant.save();
        res.status(200).json(participant);
    } catch (err) {
        next(err);
    }
});

// 5. 특정 챌린지 달성도 랭킹 조회 (GET /challenge/:id/ranking)
// 특정 챌린지에 참가한 모든 참가자의 점수를 기준으로 랭킹을 조회하는 API
router.get('/:id/ranking', async (req, res, next) => {
    try {
        const ranking = await Participant.findAll({
            where: { challengeId: req.params.id }, // 특정 챌린지에 참가한 참가자만 조회
            include: [{ model: User, attributes: ['id', 'name'] }], // 참가자 정보와 함께 유저의 id와 name도 조회
            order: [['score', 'DESC']] // 점수를 기준으로 내림차순 정렬 (높은 점수부터 낮은 점수 순)
        });
        res.status(200).json(ranking);
    } catch (err) {
        next(err);
    }
});

// 6. 챌린지 참가 취소/탈퇴 (DELETE /challenge/:id/leave/:userId)
// 특정 챌린지에서 참가자가 탈퇴하면, participants 테이블에서 해당 참가자 정보를 삭제하는 API
router.delete('/:id/leave/:userId', async (req, res, next) => {
    try {
        await Participant.destroy({
            where: { challengeId: req.params.id, userId: req.params.userId } // 특정 챌린지와 특정 유저의 참가자 정보 삭제
        });
        res.status(200).json({ message: '챌린지 탈퇴 완료' });
    } catch (err) {
        next(err);
    }
});

// 7. 챌린지 방 삭제 (DELETE /challenge/:id)
// 특정 챌린지 방을 삭제하는 API (챌린지와 연결된 참가자 및 응원 댓글도 CASCADE로 함께 삭제됨)
router.delete('/:id', async (req, res, next) => {
    try {
        // 삭제하려는 챌린지 방이 존재하는지 조회
        const challenge = await Challenge.findOne({
            where: { id: req.params.id }
        });
        if (!challenge) {
            return res.status(404).json({ message: '존재하지 않는 챌린지입니다.' });
        }

        // 요청에 userId(또는 creatorId)가 전달된 경우 개설자 본인인지 확인
        const requestUserId = req.body?.userId || req.body?.creatorId || req.query?.userId || req.query?.creatorId;
        if (requestUserId && challenge.creatorId !== requestUserId) {
            return res.status(403).json({ message: '챌린지 개설자만 방을 삭제할 수 있습니다.' });
        }

        await Challenge.destroy({
            where: { id: req.params.id }
        });
        res.status(200).json({ message: '챌린지 방 삭제 완료' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
