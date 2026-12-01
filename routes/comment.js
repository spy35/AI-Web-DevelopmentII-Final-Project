const express = require('express');
const { Comment, User, Challenge } = require('../models'); // 댓글 모델 + JOIN 조회용 User 모델과 Challenge 모델을 가져옴

const router = express.Router();

// 1. 응원 댓글 작성 (POST /comment/create)
// 유저가 특정 챌린지에 응원 댓글을 작성하면, 해당 정보를 comments 테이블에 저장하는 API
router.post('/create', async (req, res, next) => {
    try {
        // 빈 댓글(공백만 입력된 경우 포함) 등록 방지 검증
        if (!req.body.comment || !req.body.comment.trim()) {
            return res.status(400).json({ message: '댓글 내용을 입력해주세요.' });
        }

        const comment = await Comment.create({
            challengeId: req.body.challengeId, // 어떤 챌린지에 대한 댓글인지(외래키)
            userId: req.body.userId, // 누가 작성했는지(외래키)
            comment: req.body.comment.trim(), // 댓글 내용 (앞뒤 불필요한 공백 제거)
            likes: 0 // 댓글 좋아요 수 (기본값: 0)
        });
        res.status(201).json(comment);
    } catch (err) {
        next(err);
    }
});

// 2. 특정 챌린지의 댓글 목록 + 작성자 이름 JOIN 조회 (GET /comment/challenge/:challengeId)
// 특정 챌린지에 작성된 모든 댓글을 인기순/최신순으로 조회하고, 각 댓글의 작성자 이름도 함께 반환하는 API
router.get('/challenge/:challengeId', async (req, res, next) => {
    try {
        const comments = await Comment.findAll({
            where: { challengeId: req.params.challengeId }, // URL의 :challengeId 값과 일치하는 댓글만 조회
            include: [{ model: User, attributes: ['id', 'name'] }], // 연결된 users 테이블에서 id와 name만 조회
            order: [['likes', 'DESC'], ['id', 'DESC']] // 인기 댓글순(좋아요 많은 순), 동률 시 최신순(id 내림차순) 정렬
        });
        res.status(200).json(comments);
    } catch (err) {
        next(err);
    }
});

// 3. 특정 유저가 작성한 댓글 목록 + 챌린지 제목 JOIN 조회 (GET /comment/user/:userId)
// 특정 유저가 작성한 모든 댓글을 조회하고, 각 댓글이 작성된 챌린지의 제목도 함께 반환하는 API
router.get('/user/:userId', async (req, res, next) => {
    try {
        const comments = await Comment.findAll({
            where: { userId: req.params.userId }, // URL의 :userId 값과 일치하는 댓글만 조회
            include: [{ model: Challenge, attributes: ['id', 'title'] }] // 연결된 challenges 테이블에서 id와 title만 조회
        });
        res.status(200).json(comments);
    } catch (err) {
        next(err);
    }
});

// 4. 댓글 내용 수정 (PUT /comment/:id)
// 특정 댓글의 내용을 수정하는 API
router.put('/:id', async (req, res, next) => {
    try {
        await Comment.update({
            comment: req.body.comment
        }, {
            where: { id: req.params.id }
        });
        const updated = await Comment.findOne({ where: { id: req.params.id } });
        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
});

// 5. 댓글 좋아요 1 증가 (PATCH /comment/:id/like)
// 특정 댓글의 좋아요 수를 1 증가시키는 API
router.patch('/:id/like', async (req, res, next) => {
    try {
        // 해당 댓글이 존재하는지 조회
        const comment = await Comment.findOne({ where: { id: req.params.id } });
        if (!comment) return res.status(404).json({ message: '댓글 없음' });
        // 좋아요 수 1 증가 후 저장
        comment.likes += 1;
        await comment.save();
        res.status(200).json(comment);
    } catch (err) {
        next(err);
    }
});

// 6. 댓글 삭제 (DELETE /comment/:id)
// 특정 댓글을 삭제하는 API
router.delete('/:id', async (req, res, next) => {
    try {
        await Comment.destroy({ where: { id: req.params.id } });
        res.status(200).json({ message: '댓글 삭제 완료' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
