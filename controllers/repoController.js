const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User =  require("../models/userModel");
const Issue =  require("../models/issueModel");


async function createRepository (req,res)  {
    const {owner, name, issues, content, description, visibility} = req.body; 
    try {
        if(!name) {
            return res.status(400).json({error: "Repo name required"});

        }
        if(!mongoose.Types.ObjectId.isValid(owner)) {
            return res.status(400).json({error:"inv user id"});
        }

        const newRepository = new Repository({
            name, description, visibility, owner, content, issues,
        });

        const result = await newRepository.save();

        res.status(201).json({
            message: "repo created",
            repositoryID: result._id,
        });
    }catch (err) {
        console.error ('error during repo creation : ', err.message);
        res.status(500).send("server error");
    }
}
async function getAllRepositories (req,res)  {
    try {
        const repositories = await Repository.find({})
            .populate("owner")
            .populate("issues");
        res.json(repositories);
    }catch (err) {
        console.error ('error during fetching repos : ', err.message);
        res.status(500).send("server error");
    }
}
async function  fetchRepositoryById (req,res)  {
    const repoID = req.params.id;
    try {
        const repository =await Repository.find({_id: repoID})
            .populate("owner")
            .populate("issues");
        res.json(repository);
    }catch (err) {
        console.error ('error during fetching repo : ', err.message);
        res.status(500).send("server error");
    }
}
async function  fetchRepositoryByName (req,res)  {
    const name = req.params;
    try {
        const repository = await Repository.find({name: name})
            .populate("owner")
            .populate("issues");
        res.json(repository);
    }catch (err) {
        console.error ('error during fetching repo : ', err.message);
        res.status(500).send("server error");
    }
};
async function  fetchRepositoryForCurrentUser (req,res)  {
    
    const {userID} = req.params;
    

    try {
        const repositories = await Repository.find({owner: userID});
        if(!repositories || repositories.length == 0) {
            return res.status(404).json({error:"user repo not found"});
        }
        res.json({message:"repo found", repositories});
    }catch (err) {
        console.error ('error during user repo : ', err.message);
        res.status(500).send("server error");
    }
};

async function  updateRepositoryById(req,res)  {
    const {id} = req.params;
    const {content, description} = req.body;
    try {
        const repository = await Repository.findById(id);
        if(!repository) {
            return res.status(404).json({error:"repo not found"});
        }
        repository.content.push(content);
        repository.description = description;

        const updatedRepository = await repository.save();

        res.json({
            message:"Repo updated success",
            repository: updatedRepository,
        })
    }catch (err) {
        console.error ('error during updating repo : ', err.message);
        res.status(500).send("server error");
    }
};

async function  toggleVisibilityById(req,res)  {
    const {id} = req.params;
    
    try {
        const repository = await Repository.findById(id);
        if(!repository) {
            return res.status(404).json({error:"repo not found"});
        }
        repository.visibility = !repository.visibility;

        const updatedRepository = await repository.save();

        res.json({
            message:"Repo toggle success",
            repository: updatedRepository,
        })
    }catch (err) {
        console.error ('error during toggling visiblity : ', err.message);
        res.status(500).send("server error");
    }
};

async function deleteRepositoryById (req,res){
    const {id} = req.params;
    try {
        const repository = await Repository.findByIdAndDelete(id);
        if(!repository) {
            return res.status(404).json({error:"repo not found"});
        }
        res.json({message: "repo deleted success"});
    }catch (err) {
        console.error ('error during toggling visiblity : ', err.message);
        res.status(500).send("server error");
    }
};

module.exports = {
    createRepository,
    getAllRepositories,
    fetchRepositoryById,
    fetchRepositoryByName,
    fetchRepositoryForCurrentUser,
    updateRepositoryById,
    toggleVisibilityById,
    deleteRepositoryById
}