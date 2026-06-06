const supabase = require('../config/supabase');

exports.createUser = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('users')
            .insert([req.body])
            .select();

        if (error) throw error;

        res.status(201).json(data);
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

exports.getUsers = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*');

        if (error) throw error;

        res.json(data);
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};