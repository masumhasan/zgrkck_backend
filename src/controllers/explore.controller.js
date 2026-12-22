const exploreService = require('../services/explore.service');
const safetyEscalation = require('../services/safety_escalation.service');
const { User } = require('../models/user.model');
const { successResponse, errorResponse } = require('../utils/response.util');

// explore controller — manages AI recipe search and personalized surprise-me endpoints
class ExploreController {
  async aiSearch(req, res, next) {
    try {
      const query = String(req.body?.query || req.query?.query || req.query?.q || '').slice(0, 200); // caps what is sent to the AI
      let user = null;
      if (req.user?.id) {
        user = await User.findById(req.user.id).lean();
      }

      const escalation = await safetyEscalation.screen(req.user?.id, query);
      if (escalation) return successResponse(res, { chips: [], recipes: [], total: 0, escalation }, 'We cannot search for that');
      const result = await exploreService.aiSearchRecipes(user, query);
      return successResponse(res, result, 'Recipes found successfully');
    } catch (err) {
      next(err);
    }
  }

  async getSurpriseMe(req, res, next) {
    try {
      const { filter = 'Something new', excludeId = '' } = req.query;
      let user = null;
      if (req.user?.id) {
        user = await User.findById(req.user.id).lean();
      }

      const result = await exploreService.getSurpriseRecipe(user, { filter, excludeId });
      if (!result) return errorResponse(res, 'No recipe matches your profile right now', 404);
      return successResponse(res, result, 'Surprise recipe fetched successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ExploreController();

