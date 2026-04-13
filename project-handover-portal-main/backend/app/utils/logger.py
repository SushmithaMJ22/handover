import logging
import sys

def setup_logger(name: str):
    logger = logging.getLogger(name)
    logger.setLevel(logging.INFO)
    
    if not logger.handlers:
        formatter = logging.Formatter(
            "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
        )
        
        # Console handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setFormatter(formatter)
        logger.addHandler(console_handler)
        
        # We can add a file handler for audit/system logs later if needed
        # file_handler = logging.FileHandler("system.log")
        # file_handler.setFormatter(formatter)
        # logger.addHandler(file_handler)
        
    return logger

logger = setup_logger("handover_system")
